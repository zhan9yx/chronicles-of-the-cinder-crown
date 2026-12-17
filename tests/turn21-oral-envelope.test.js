import test from 'node:test';
import assert from 'node:assert/strict';
import { axialProfile } from '../src/core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../src/core/creature_motion/OralSculpt.js';
import { buildColossalHumpbackWhaleExemplar } from '../src/core/creature_motion/HumpbackExemplar.js';
import { buildFourFoldWyvernExemplar } from '../src/core/creature_motion/WyvernExemplar.js';
import { packSources, readDescriptor, selectSources } from '../src/core/asset_runtime/PackSources.js';
import { oralCavityIntegrityAudit, posedJointGapAudit } from '../scripts/engineering/lib/v3-anatomy.mjs';
import { occupancy } from '../scripts/engineering/lib/v3-posed.mjs';
import { buildVisual as buildTwinheadHound } from '../src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/b6_p2_cinder_twinhead_hound.js';
import * as armadilloMod from '../src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_rimeplate_boulder_armadillo.js';
import * as ferretMod from '../src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_snow_white_longtail_ferret.js';

const COLORS = {
  gum: 0xa04050,
  palate: 0x803040,
  tongue: 0xd06070,
  skin: () => 0x556677,
};

function makeRodSpy() {
  const calls = [];
  return {
    calls,
    rod(nodes, color) {
      calls.push({ nodes, color });
    },
  };
}

function assertCapsuleStrictlyInsideProfile(nodes, profile, margin, centerX = 0, bounds = null) {
  assert.equal(nodes.length, 2);
  const [[xL, y0, z0, r0], [xR, y1, z1, r1]] = nodes;
  assert.equal(y0, y1);
  assert.equal(z0, z1);
  assert.equal(r0, r1);
  assert.ok(xL <= xR, `expected xL <= xR, got ${xL} > ${xR}`);
  const r = Math.max(0.55, r0);
  const eps = 1e-5;
  for (let z = Math.floor(z0 - r); z <= Math.ceil(z0 + r); z += 1) {
    if (Math.abs(z - z0) > r + eps) continue;
    const [cy, rx, ry] = profile(z);
    for (let y = Math.floor(y0 - r); y <= Math.ceil(y0 + r); y += 1) {
      const rem2 = r * r - (y - y0) ** 2 - (z - z0) ** 2;
      if (rem2 < 0) continue;
      const dxCap = Math.sqrt(rem2);
      for (let x = Math.floor(xL - dxCap); x <= Math.ceil(xR + dxCap); x += 1) {
        const cx = Math.max(xL, Math.min(xR, x));
        if ((x - cx) ** 2 + (y - y0) ** 2 + (z - z0) ** 2 > r * r + eps) continue;
        const dx = Math.abs(x - centerX);
        const dy = Math.abs(y - cy);
        assert.ok(
          ((dx + margin) / rx) ** 2 + (dy / ry) ** 2 <= 1 + eps,
          `voxel (${x},${y},${z}) breaches horizontal cheek margin ${margin} (rx=${rx}, ry=${ry}, cy=${cy})`,
        );
        assert.ok(
          (dx / rx) ** 2 + ((dy + margin) / ry) ** 2 <= 1 + eps,
          `voxel (${x},${y},${z}) breaches vertical margin ${margin} (rx=${rx}, ry=${ry}, cy=${cy})`,
        );
        if (bounds) {
          assert.ok(x >= bounds.lo[0] - eps && x <= bounds.hi[0] + eps, `voxel x=${x} outside bounds`);
          assert.ok(y >= bounds.lo[1] - eps && y <= bounds.hi[1] + eps, `voxel y=${y} outside bounds`);
          assert.ok(z >= bounds.lo[2] - eps && z <= bounds.hi[2] + eps, `voxel z=${z} outside bounds`);
        }
      }
    }
  }
}

function inspectExemplar(buildFn, lodLevel) {
  const grids = new Map();
  const meshGrids = new Map();
  const handle = buildFn({
    lodLevel,
    inspectGrid: (g, name, origin) => grids.set(name, { g, origin }),
    inspectMeshGrid: (g, name, origin, step) => meshGrids.set(name, { g, origin, step }),
  });
  return { handle, grids, meshGrids };
}

test('narrow heads clamp both condyle cheeks inside the section and omit when unprovable', () => {
  const narrow = axialProfile([
    [0, 12, 5, 6],
    [10, 12, 5, 6],
    [20, 12, 4.5, 5.5],
    [30, 12, 2.5, 3],
  ]);
  const mouth = oralSculpt(narrow, {
    hinge: [0, 11, 10],
    lip: () => 12,
    tip: 28,
    baleen: false,
    ...COLORS,
  });
  const spy = makeRodSpy();
  const report = mouth.condyle(spy);
  assert.equal(report.ok, true);
  assert.equal(report.placed, true);
  assert.equal(report.clamped, true);
  assert.equal(mouth.meta.condyle, report);
  assert.equal(spy.calls.length, 1);
  assert.equal(spy.calls[0].color, COLORS.gum);
  assert.ok(report.radius + report.reachLeft < 4, 'left cheek must stay inside rx=5 with margin');
  assert.ok(report.radius + report.reachRight < 4, 'right cheek must stay inside rx=5 with margin');
  assertCapsuleStrictlyInsideProfile(spy.calls[0].nodes, narrow, report.margin);

  const tiny = axialProfile([
    [0, 10, 1.4, 1.4],
    [10, 10, 1.4, 1.4],
    [20, 10, 1.4, 1.4],
  ]);
  const tinyMouth = oralSculpt(tiny, {
    hinge: [0, 10, 10],
    lip: () => 10,
    tip: 19,
    baleen: false,
    ...COLORS,
  });
  const tinySpy = makeRodSpy();
  const tinyReport = tinyMouth.condyle(tinySpy);
  assert.equal(tinyReport.ok, false);
  assert.equal(tinyReport.placed, false);
  assert.equal(tinyReport.reason, 'insufficient_clearance');
  assert.equal(tinySpy.calls.length, 0);
  assert.equal(tinyMouth.meta.condyle, tinyReport);

  const sliver = axialProfile([
    [0, 10, 0.8, 2],
    [10, 10, 0.8, 2],
  ]);
  const sliverSpy = makeRodSpy();
  const sliverReport = oralSculpt(sliver, {
    hinge: [0, 10, 5],
    lip: () => 10,
    tip: 9,
    baleen: false,
    ...COLORS,
  }).condyle(sliverSpy);
  assert.equal(sliverReport.placed, false);
  assert.equal(sliverReport.reason, 'section_too_narrow');
  assert.equal(sliverSpy.calls.length, 0);
});

test('eccentric hinges and asymmetric bounds trim each side independently and reject outside hinges', () => {
  const wide = axialProfile([
    [0, 15, 10, 10],
    [20, 15, 10, 10],
    [40, 15, 10, 10],
  ]);
  // Eccentric to the right (x0 = +5 inside [-10, +10])
  const rightSpy = makeRodSpy();
  const rightReport = oralSculpt(wide, {
    hinge: [5, 15, 20],
    lip: () => 16,
    tip: 38,
    baleen: false,
    ...COLORS,
  }).condyle(rightSpy);
  assert.equal(rightReport.placed, true);
  assert.ok(rightReport.reachLeft > rightReport.reachRight, 'wide left side keeps more reach than tight right side');
  assert.ok(rightReport.span.x[1] <= 9 + 1e-6);
  assert.ok(rightReport.span.x[0] >= -9 - 1e-6);
  assertCapsuleStrictlyInsideProfile(rightSpy.calls[0].nodes, wide, rightReport.margin);

  // Explicit centerX shifts the profile frame cleanly to match an offset head
  const shiftedSpy = makeRodSpy();
  const shiftedReport = oralSculpt(wide, {
    hinge: [-7, 15, 20],
    lip: () => 16,
    tip: 38,
    baleen: false,
    centerX: -7,
    ...COLORS,
  }).condyle(shiftedSpy);
  assert.equal(shiftedReport.placed, true);
  assert.equal(shiftedReport.reachLeft, shiftedReport.reachRight);
  assertCapsuleStrictlyInsideProfile(shiftedSpy.calls[0].nodes, wide, shiftedReport.margin, -7);

  // Without centerX, an eccentric hinge outside the safe section is omitted
  const outsideSpy = makeRodSpy();
  const outsideReport = oralSculpt(wide, {
    hinge: [-10, 15, 20],
    lip: () => 16,
    tip: 38,
    baleen: false,
    ...COLORS,
  }).condyle(outsideSpy);
  assert.equal(outsideReport.placed, false);
  assert.equal(outsideReport.reason, 'hinge_outside_section');
  assert.equal(outsideSpy.calls.length, 0);

  // Vertical eccentricity (near lower chin boundary)
  const lowSpy = makeRodSpy();
  const lowReport = oralSculpt(wide, {
    hinge: [0, 7.5, 20],
    lip: () => 10,
    tip: 38,
    baleen: false,
    ...COLORS,
  }).condyle(lowSpy);
  assert.equal(lowReport.placed, true);
  assert.ok(lowReport.radius <= 1.5 + 1e-6);
  assertCapsuleStrictlyInsideProfile(lowSpy.calls[0].nodes, wide, lowReport.margin);

  // Asymmetric bounds intersection (config bounds + condyle bounds)
  const configBounds = { lo: [-12, 0, 10], hi: [12, 30, 35] };
  const jawBounds = { lo: [-3, 12, 17], hi: [12, 18, 30] };
  const mergedBounds = { lo: [-3, 12, 17], hi: [12, 18, 30] };
  const boundSpy = makeRodSpy();
  const boundReport = oralSculpt(wide, {
    hinge: [0, 15, 20],
    lip: () => 16,
    tip: 38,
    baleen: false,
    bounds: configBounds,
    ...COLORS,
  }).condyle(boundSpy, { bounds: jawBounds });
  assert.equal(boundReport.placed, true);
  assert.ok(boundReport.span.x[0] >= -3 - 1e-6);
  assert.ok(boundReport.span.y[0] >= 12 - 1e-6 && boundReport.span.y[1] <= 18 + 1e-6);
  assert.ok(boundReport.span.z[0] >= 17 - 1e-6 && boundReport.span.z[1] <= 30 + 1e-6);
  assert.ok(boundReport.reachRight > boundReport.reachLeft);
  assertCapsuleStrictlyInsideProfile(boundSpy.calls[0].nodes, wide, boundReport.margin, 0, mergedBounds);

  // Disjoint bounds or hinge outside bounds are rejected without calling rod
  const emptySpy = makeRodSpy();
  const emptyReport = oralSculpt(wide, {
    hinge: [0, 15, 20],
    lip: () => 16,
    tip: 38,
    baleen: false,
    bounds: { lo: [-10, 0, 0], hi: [-2, 30, 40] },
    ...COLORS,
  }).condyle(emptySpy, { bounds: { lo: [2, 0, 0], hi: [10, 30, 40] } });
  assert.equal(emptyReport.placed, false);
  assert.equal(emptyReport.reason, 'empty_bounds');
  assert.equal(emptySpy.calls.length, 0);

  const oobSpy = makeRodSpy();
  const oobReport = oralSculpt(wide, {
    hinge: [0, 15, 20],
    lip: () => 16,
    tip: 38,
    baleen: false,
    ...COLORS,
  }).condyle(oobSpy, { bounds: { lo: [3, 0, 0], hi: [10, 30, 40] } });
  assert.equal(oobReport.placed, false);
  assert.equal(oobReport.reason, 'hinge_outside_bounds');
  assert.equal(oobSpy.calls.length, 0);
});

test('voxel pitch, lodStep, marginMeters and missing profile domain constrain or omit safely', () => {
  const wide = axialProfile([
    [0, 20, 20, 20],
    [25, 20, 20, 20],
    [50, 20, 20, 20],
  ]);

  // Coarser voxel pitch shrinks cell dimensions to stay within reference physical size
  const coarseSpy = makeRodSpy();
  const coarse = oralSculpt(wide, {
    hinge: [0, 20, 25],
    lip: () => 22,
    tip: 48,
    baleen: false,
    voxelSize: 0.05,
    ...COLORS,
  }).condyle(coarseSpy);
  assert.equal(coarse.placed, true);
  assert.equal(coarse.radius, 2);
  assert.equal(coarse.reachLeft, 2.5);
  assert.equal(coarse.reachRight, 2.5);
  assert.equal(coarse.clamped, false);

  // Coarser baleen whale pitch (0.088m vs 0.035m reference) scales down instead of punching through
  const coastalProfile = axialProfile([
    [16, 21.8, 15.6, 13.8],
    [28, 22, 14.8, 12.8],
    [40, 22, 13.0, 10.5],
    [52, 22, 9.5, 7.0],
    [67, 22, 3.0, 2.5],
  ]);
  const coastalSpy = makeRodSpy();
  const coastal = oralSculpt(coastalProfile, {
    hinge: [0, 19, 34],
    lip: (z) => Math.round(20.4 + 0.08 * (z - 34)),
    tip: 65,
    baleen: true,
    voxelSize: 0.088,
    ...COLORS,
  }).condyle(coastalSpy);
  assert.equal(coastal.placed, true);
  assert.ok(coastal.radius < 6 && coastal.reachLeft < 8);
  assertCapsuleStrictlyInsideProfile(coastalSpy.calls[0].nodes, coastalProfile, coastal.margin);

  // Very coarse pitch pushes target below minimum radius -> omitted
  const tooCoarseSpy = makeRodSpy();
  const tooCoarse = oralSculpt(wide, {
    hinge: [0, 20, 25],
    lip: () => 22,
    tip: 48,
    baleen: false,
    voxelSize: 0.25,
    ...COLORS,
  }).condyle(tooCoarseSpy);
  assert.equal(tooCoarse.placed, false);
  assert.equal(tooCoarse.reason, 'radius_below_minimum');
  assert.equal(tooCoarseSpy.calls.length, 0);

  // Fine pitch with metric margin converts cleanly to cells
  const metricSpy = makeRodSpy();
  const metric = oralSculpt(wide, {
    hinge: [0, 20, 25],
    lip: () => 22,
    tip: 48,
    baleen: false,
    voxelSize: 0.005,
    marginMeters: 0.02,
    ...COLORS,
  }).condyle(metricSpy);
  assert.equal(metric.placed, true);
  assert.equal(metric.margin, 4);

  // marginMeters without voxelSize cannot be proved
  const noVsSpy = makeRodSpy();
  const noVs = oralSculpt(wide, {
    hinge: [0, 20, 25],
    lip: () => 22,
    tip: 48,
    baleen: false,
    marginMeters: 0.02,
    ...COLORS,
  }).condyle(noVsSpy);
  assert.equal(noVs.placed, false);
  assert.equal(noVs.reason, 'missing_voxel_size');
  assert.equal(noVsSpy.calls.length, 0);

  // Invalid voxelSize, conflicting aliases, and invalid lodStep are rejected
  const badVs = oralSculpt(wide, {
    hinge: [0, 20, 25],
    lip: () => 22,
    tip: 48,
    voxelSize: -0.01,
    ...COLORS,
  }).condyle(makeRodSpy());
  assert.equal(badVs.reason, 'invalid_voxel_size');

  const conflictVs = oralSculpt(wide, {
    hinge: [0, 20, 25],
    lip: () => 22,
    tip: 48,
    voxelSize: 0.005,
    voxelSizeMeters: 0.01,
    ...COLORS,
  }).condyle(makeRodSpy());
  assert.equal(conflictVs.reason, 'invalid_voxel_size');

  const badStep = oralSculpt(wide, {
    hinge: [0, 20, 25],
    lip: () => 22,
    tip: 48,
    ...COLORS,
  }).condyle(makeRodSpy(), { lodStep: 1.5 });
  assert.equal(badStep.reason, 'invalid_lod_step');

  // lodStep raises required wall clearance in bind cells
  const medium = axialProfile([
    [0, 10, 4.5, 4.5],
    [20, 10, 4.5, 4.5],
  ]);
  const lod1 = oralSculpt(medium, {
    hinge: [0, 10, 10],
    lip: () => 11,
    tip: 19,
    ...COLORS,
  }).condyle(makeRodSpy(), { lodStep: 1 });
  const lod3 = oralSculpt(medium, {
    hinge: [0, 10, 10],
    lip: () => 11,
    tip: 19,
    ...COLORS,
  }).condyle(makeRodSpy(), { lodStep: 3 });
  assert.equal(lod1.placed, true);
  assert.ok(lod3.placed && lod3.margin === 3 && lod3.radius < lod1.radius);

  // Hinge right at the start of the profile has no backward section evidence -> omitted
  const edgeSpy = makeRodSpy();
  const edge = oralSculpt(wide, {
    hinge: [0, 20, 0],
    lip: () => 22,
    tip: 48,
    ...COLORS,
  }).condyle(edgeSpy);
  assert.equal(edge.placed, false);
  assert.equal(edge.reason, 'profile_unavailable');
  assert.equal(edgeSpy.calls.length, 0);

  // Hinge past snout tip -> omitted
  const pastTip = oralSculpt(wide, {
    hinge: [0, 20, 40],
    lip: () => 22,
    tip: 40,
    ...COLORS,
  }).condyle(makeRodSpy());
  assert.equal(pastTip.placed, false);
  assert.equal(pastTip.reason, 'hinge_past_tip');

  // Missing rod callback -> omitted cleanly
  const missingRod = oralSculpt(wide, {
    hinge: [0, 20, 25],
    lip: () => 22,
    tip: 48,
    ...COLORS,
  }).condyle(null);
  assert.equal(missingRod.placed, false);
  assert.equal(missingRod.reason, 'missing_rod');

  // Legacy numeric 2nd argument on condyle is ignored without failing
  const legacySpy = makeRodSpy();
  const legacy = oralSculpt(wide, {
    hinge: [0, 20, 25],
    lip: () => 22,
    tip: 48,
    ...COLORS,
  }).condyle(legacySpy, 0x123456);
  assert.equal(legacy.placed, true);
  assert.equal(legacySpy.calls[0].color, COLORS.gum);
});

test('large baleen filter-feeder and drake exemplars preserve articulated jaw integrity at both LODs', () => {
  for (const [label, buildFn] of [
    ['humpback', buildColossalHumpbackWhaleExemplar],
    ['wyvern', buildFourFoldWyvernExemplar],
  ]) {
    for (const lod of [0, 1]) {
      const { handle, grids, meshGrids } = inspectExemplar(buildFn, lod);
      try {
        assert.equal(handle.oral.condyle.placed, true, `${label} lod${lod} condyle should be placed`);
        if (label === 'humpback') {
          assert.equal(handle.oral.condyle.radius, 13);
          assert.equal(handle.oral.condyle.reachLeft, 18);
          assert.equal(handle.oral.condyle.reachRight, 18);
          assert.equal(handle.oral.condyle.clamped, false);
        } else {
          assert.ok(handle.oral.condyle.radius >= 3 && handle.oral.condyle.radius <= 4);
        }
        const oral = oralCavityIntegrityAudit(handle, grids);
        assert.deepEqual(oral.issues, [], `${label} lod${lod} oral issues`);
        assert.ok(oral.openRays >= 15 && oral.leaks === 0 && oral.exposed === 0);
        const posed = posedJointGapAudit(handle, grids);
        assert.deepEqual(posed.issues, [], `${label} lod${lod} posed issues`);
        const posedMesh = posedJointGapAudit(handle, meshGrids);
        assert.deepEqual(posedMesh.issues, [], `${label} lod${lod} posed mesh issues`);
        const gumCount = grids.get('jaw').g.cells.reduce((n, v) => n + ((v & 0xffffff) === handle.oral.gum), 0);
        assert.ok(gumCount > 20, `${label} lod${lod} jaw retains gum hub`);
        const maxAngle = handle.joints.jaw.limits.rx[1];
        handle.animate(handle.motionProfile.windup, 'roar', { actionElapsed: handle.motionProfile.windup });
        assert.ok(handle.joints.jaw.rotation.x > 0 && handle.joints.jaw.rotation.x <= maxAngle);
      } finally {
        handle.dispose();
      }
    }
  }
});

test('real small wildlife and asymmetric dual-head packs stay inside cheeks without jaw hinge tears', async () => {
  const pack = await readDescriptor(selectSources(packSources(), 'pack_fauna_creature_families_wildlife')[0]);
  for (const id of ['c4_wildlife_brook_fish', 'c4_wildlife_frog', 'c4_wildlife_hare', 'c4_wildlife_red_fox']) {
    const entry = pack.entries.find((e) => e.id === id);
    assert.ok(entry, `missing ${id}`);
    const grids = new Map();
    const handle = entry.buildVisual({
      lodLevel: 0,
      inspectGrid: (g, name, origin) => grids.set(name, { g, origin }),
    });
    try {
      const oral = oralCavityIntegrityAudit(handle, grids);
      const tears = oral.issues.filter((i) => i.code === 'jaw_hinge_throat_tear');
      assert.deepEqual(tears, [], `${id} must not expose rear condyle voxels`);
      const posed = posedJointGapAudit(handle, grids);
      assert.deepEqual(posed.issues.filter((i) => i.bone === 'jaw'), [], `${id} jaw must stay connected`);
      if (id === 'c4_wildlife_brook_fish') {
        const head = occupancy(grids.get('head'));
        const jawPart = grids.get('jaw');
        const jaw = occupancy(jawPart);
        const [ox, oy] = jawPart.origin;
        let exposedCheek = 0;
        for (let z = 20; z <= 26; z += 1) {
          for (let y = oy; y < oy + jawPart.g.dimY; y += 1) {
            for (let x = ox; x < ox + jawPart.g.dimX; x += 1) {
              if ((jaw(x, y, z) & 0xffffff) === handle.oral.gum && Math.abs(x) >= 1) {
                if (!head(x, y, z) || !head(x + Math.sign(x), y, z)) exposedCheek += 1;
              }
            }
          }
        }
        assert.equal(exposedCheek, 0, 'brook fish condyle must stay strictly behind head cheek skin');
      }
      if (id === 'c4_wildlife_hare') {
        assert.equal(handle.oral.condyle.placed, false);
        assert.equal(handle.oral.condyle.reason, 'insufficient_clearance');
      }
    } finally {
      handle.dispose();
    }
  }

  // Dual-head creature passes unshifted profile with x0 = -7; without centerX it is safely omitted
  const houndGrids = new Map();
  const hound = buildTwinheadHound({
    lodLevel: 0,
    inspectGrid: (g, name, origin) => houndGrids.set(name, { g, origin }),
  });
  try {
    assert.equal(hound.oral.condyle.placed, false);
    assert.equal(hound.oral.condyle.reason, 'hinge_outside_section');
    assert.deepEqual(oralCavityIntegrityAudit(hound, houndGrids).issues, []);
    assert.deepEqual(posedJointGapAudit(hound, houndGrids).issues.filter((i) => i.bone.startsWith('jaw')), []);
  } finally {
    hound.dispose();
  }
});

test('reversed upper/lower calls neither throw nor fabricate contours, while valid callbacks keep working', () => {
  const profile = axialProfile([
    [0, 12, 8, 8],
    [20, 12, 8, 8],
  ]);
  let skinCalls = 0;
  let loftCalls = 0;
  const mouth = oralSculpt(profile, {
    hinge: [0, 10, 5],
    lip: () => 12,
    tip: 18,
    baleen: false,
    gum: COLORS.gum,
    palate: COLORS.palate,
    tongue: COLORS.tongue,
    skin(x, y, z) {
      skinCalls += 1;
      assert.ok(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z));
      return 0x334455;
    },
  });

  const fakeLoft = () => {
    loftCalls += 1;
  };
  assert.equal(mouth.upper(fakeLoft), null);
  assert.equal(mouth.lower(fakeLoft), null);
  assert.equal(mouth.upper({ loft: fakeLoft }, { skin: COLORS.skin }), null);
  assert.equal(mouth.lower({ loft: fakeLoft }, { skin: COLORS.skin }), null);
  assert.equal(loftCalls, 0);
  assert.equal(skinCalls, 0);
  assert.deepEqual(mouth.meta.reversedCalls, [
    { method: 'upper', argType: 'function' },
    { method: 'lower', argType: 'function' },
    { method: 'upper', argType: 'object' },
    { method: 'lower', argType: 'object' },
  ]);

  // Valid per-voxel shading callbacks remain intact
  assert.equal(mouth.upper(0, 18, 12, 0.75, 0, 14), 0x334455);
  assert.equal(mouth.upper(0, 11, 12, -0.125, 0, 7), null);
  assert.equal(mouth.upper(0, 10, 7, -0.25, 0, 6), mouth.meta.throat);
  assert.equal(mouth.lower(0, 13, 12, 0.125, 0, 9), null);
  assert.equal(mouth.lower(0, 5, 12, -0.875, 0, 1), 0x334455);
  assert.ok(skinCalls === 2);

  // Legacy pack modules with reversed calls and 2-element hinge still load without crashing
  const buildArmadillo = armadilloMod.buildVisual ?? armadilloMod.default?.buildVisual;
  const armadillo = buildArmadillo({ lodLevel: 0 });
  try {
    assert.equal(armadillo.oral.condyle.placed, false);
    assert.equal(armadillo.oral.condyle.reason, 'invalid_hinge');
    assert.equal(armadillo.oral.reversedCalls.length, 2);
  } finally {
    armadillo.dispose();
  }

  const buildFerret = ferretMod.buildVisual ?? ferretMod.default?.buildVisual;
  const ferret = buildFerret({ lodLevel: 0 });
  try {
    assert.equal(ferret.oral.condyle, null);
    assert.equal(ferret.oral.reversedCalls.length, 2);
  } finally {
    ferret.dispose();
  }
});
