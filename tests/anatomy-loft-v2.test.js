import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import {
  computeFrenetFrames,
  computeParallelTransportFrames,
  initialTransportFrame,
  measureFrameContinuity,
  parallelTransportVector,
  sampleTransportCurve,
  v3Dot,
  v3Len,
} from '../src/core/creature_motion/TransportFrame.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  coatFlowRelief,
  computeJointCollarLength,
  computeJointCollarSection,
  evalAnatomicalSection,
  evalEndCapShrink,
  hash3,
  sculptTransportJointCollar,
  valueNoise3D,
  woolLockField,
} from '../src/core/creature_motion/AnatomicalSections.js';
import {
  axialProfile,
  createAnatomicalSculptor,
  loftAnatomical,
  loftAnatomicalPlug,
  loftSocketPlug,
  sculptOptionBLateralEyes,
  sculptQuadrupedHoof,
  sculptQuadrupedLimb,
  sculptor,
  sweepTransportTube,
} from '../src/core/creature_motion/AnatomyLoft.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

/**
 * Pure zero-Three.js rig harness matching `VoxelV3RigKernel.rig()` bone/LOD/AO meshing
 * contract so `anatomy-loft-v2.test.js` runs completely standalone without `three`.
 */
function createZeroThreeRig(id, vs, ctx = {}, options = {}) {
  const step = ctx.lodLevel >= 1 ? (options.lodStep ?? 2) : 1;
  const joints = Object.create(null);
  const nodes = [];
  const bounds = {
    min: { x: Infinity, y: Infinity, z: Infinity },
    max: { x: -Infinity, y: -Infinity, z: -Infinity },
  };
  const stats = {
    vertexCount: 0,
    triangleCount: 0,
    drawCalls: 0,
    solidVoxels: 0,
    hasBakedAO: true,
    voxelSizeMeters: vs,
  };
  const axes = ['x', 'y', 'z'];

  function bone(name, parent, origin, dims, anchor, sculpt) {
    const base = joints[parent];
    if (joints[name] || (!base && name !== 'root')) throw new Error('Invalid bone ' + name);
    const node = { name, parentId: parent, origin, children: [], buffers: [], materialKeys: [] };
    if (base) base.children.push(node);
    nodes.push(node);
    joints[name] = node;
    if (!sculpt) return;
    const g = new VoxelCraftGrid(dims[0], dims[1], dims[2], { voxelSizeMeters: vs });
    sculpt(g, ...anchor);
    const meshGrid = step === 1 ? g : g.downsample(step);
    const mesh = meshGrid.meshWithBakedAO();
    if (!mesh.buffers.length || !(mesh.stats?.solidVoxels > 0 && mesh.stats?.vertexCount > 0)) {
      throw new Error('Empty bone ' + name);
    }
    const lo = [Infinity, Infinity, Infinity];
    for (let i = 0; i < meshGrid.cells.length; i++) {
      if (meshGrid.cells[i]) {
        lo[0] = Math.min(lo[0], i % meshGrid.dimX);
        lo[1] = Math.min(lo[1], Math.floor(i / meshGrid._strideY));
        lo[2] = Math.min(lo[2], Math.floor(i / meshGrid.dimX) % meshGrid.dimZ);
      }
    }
    for (const [i, k] of axes.entries()) {
      const delta = (lo[i] * step - anchor[i]) * vs - mesh.bounds.min[k];
      for (const b of mesh.buffers) {
        for (let j = i; j < b.positions.length; j += 3) b.positions[j] += delta;
      }
      bounds.min[k] = Math.min(bounds.min[k], mesh.bounds.min[k] + delta + origin[i] * vs);
      bounds.max[k] = Math.max(bounds.max[k], mesh.bounds.max[k] + delta + origin[i] * vs);
    }
    node.buffers = mesh.buffers;
    node.materialKeys = [...g.materialKeys];
    node.voxelSizeMeters = meshGrid.voxelSizeMeters;
    for (const key of ['vertexCount', 'triangleCount', 'drawCalls', 'solidVoxels']) {
      stats[key] += mesh.stats[key];
    }
  }

  return {
    bone,
    complete() {
      return { id, nodes, joints, bounds, stats };
    },
  };
}

function createVoxelMap() {
  const map = new Map();
  const key = (x, y, z) => `${Math.round(x)},${Math.round(y)},${Math.round(z)}`;
  const point = (x, y, z, color, mat = 'matte_voxel') => {
    if (color == null) return;
    map.set(key(x, y, z), { x: Math.round(x), y: Math.round(y), z: Math.round(z), color, mat });
  };
  const clear = (x, y, z) => {
    map.delete(key(x, y, z));
  };
  const has = (x, y, z) => map.has(key(x, y, z));
  const get = (x, y, z) => map.get(key(x, y, z)) ?? null;
  return { map, point, clear, has, get };
}

function countConnectedComponents6(voxelMap) {
  const visited = new Set();
  const dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  let components = 0;
  for (const [k, v] of voxelMap.entries()) {
    if (visited.has(k)) continue;
    components++;
    const stack = [v];
    visited.add(k);
    while (stack.length) {
      const cur = stack.pop();
      for (const [dx, dy, dz] of dirs) {
        const nk = `${cur.x + dx},${cur.y + dy},${cur.z + dz}`;
        if (!visited.has(nk) && voxelMap.has(nk)) {
          visited.add(nk);
          stack.push(voxelMap.get(nk));
        }
      }
    }
  }
  return components;
}

// ============================================================================
// 1. Source Hygiene & Zero-Three Compliance
// ============================================================================

test('WP-AC05 hygiene: zero three imports, zero spaced middle-dot, zero emoji', () => {
  const files = [
    'src/core/creature_motion/TransportFrame.js',
    'src/core/creature_motion/AnatomicalSections.js',
    'src/core/creature_motion/AnatomyLoft.js',
  ];
  const emojiRe = /\p{Extended_Pictographic}/u;
  const threeRe = /\bfrom\s+['"]three(?:\/[^'"]*)?['"]|\bimport\s+[^;]*\bthree\b/i;

  for (const rel of files) {
    const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(src.includes(' \u00b7 '), false, `${rel} must not contain spaced middle-dot`);
    assert.equal(emojiRe.test(src), false, `${rel} must not contain Unicode emoji`);
    assert.equal(threeRe.test(src), false, `${rel} must not import three`);
  }
});

// ============================================================================
// 2. 100% Legacy v1 Backward Compatibility
// ============================================================================

test('WP-AC05 v1 compatibility: axialProfile, sculptor({point,rod,loft}), and loftSocketPlug at LOD0 & LOD1', () => {
  const prof = axialProfile([
    [-10, 20, 4, 5],
    [0, 22, 8, 9],
    [10, 20, 4, 5],
  ]);
  assert.deepEqual(prof(0), [22, 8, 9]);
  assert.throws(() => prof(-11), RangeError);
  assert.throws(() => axialProfile([[0, 10, 4, 4]]), RangeError);
  assert.throws(() => axialProfile([[0, 10, 4, 4], [0, 10, 4, 4]]), RangeError);

  const plug = loftSocketPlug(prof, 0, -1, 0.35, 2);
  assert.ok(plug.length >= 4);
  assert.equal(plug.to, 0);
  assert.equal(plug.from, -plug.length);

  // Build legacy multi-bone rig using sculptor({ bone }) at LOD0 and LOD1
  const buildLegacy = (lodLevel) => {
    const r = createZeroThreeRig('test_v1_compat', 0.04, { lodLevel }, { lodStep: 2 });
    const part = sculptor(r);
    part('pelvis', 'root', [0, 20, -5], [-12, 8, -14], [12, 34, 4], ({ loft }) => {
      loft(prof, -10, 0, () => 0x775533);
    });
    part('torso', 'pelvis', [0, 20, 0], [-12, 8, plug.from - 1], [12, 34, 14], ({ point, rod, loft }) => {
      plug.draw(loft, 0x554433);
      loft(prof, 0, 10, () => 0x886644);
      rod([[0, 22, 8, 2.5], [0, 26, 12, 1.5]], 0xaa8866);
      point(0, 27, 12, 0xffeecc);
    });
    return r.complete();
  };
  const lod0 = buildLegacy(0);
  const lod1 = buildLegacy(1);
  assert.ok(lod0.stats.solidVoxels > 2000);
  assert.ok(lod0.stats.vertexCount > 0);
  assert.ok(lod1.stats.solidVoxels > 200);
  assert.ok(lod1.stats.triangleCount < lod0.stats.triangleCount);
});

// ============================================================================
// 3. TransportFrame: Straight, Curved, Steep Vertical Neck, Reverse S-Bend
// ============================================================================

test('TransportFrame: straight lines, 3D curves, steep 60-90 deg necks, and reverse S-bends have zero flip and zero twist', () => {
  // 3a. Straight horizontal, vertical, and diagonal curves
  const straightCases = [
    [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 30 }],
    [{ x: 0, y: 0, z: 0 }, { x: 0, y: 30, z: 0 }],
    [{ x: 0, y: 0, z: 0 }, { x: 20, y: 20, z: 20 }],
  ];
  for (const pts of straightCases) {
    const frames = sampleTransportCurve(pts, { stepVoxels: 0.35 });
    const stats = measureFrameContinuity(frames);
    assert.equal(stats.hasFlip, false);
    assert.ok(stats.maxOrthoError < 1e-10, `ortho error ${stats.maxOrthoError}`);
    assert.ok(stats.totalTwistRad < 1e-6, `straight twist ${stats.totalTwistRad}`);
    assert.ok(stats.maxNormalStepRad < 1e-6);
  }

  // 3b. Gently curved 3D helix / ram horn arc
  const curved3D = [];
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * Math.PI * 1.4;
    curved3D.push({
      x: 4 + Math.sin(a) * 10,
      y: 12 + Math.cos(a) * 8,
      z: i * 2.5,
    });
  }
  const curvedFrames = sampleTransportCurve(curved3D, { stepVoxels: 0.35 });
  const curvedStats = measureFrameContinuity(curvedFrames);
  assert.equal(curvedStats.hasFlip, false);
  assert.ok(curvedStats.maxOrthoError < 1e-10);
  assert.ok(curvedStats.totalTwistRad < 1e-5, `3D curve twist ${curvedStats.totalTwistRad}`);
  assert.ok(curvedStats.minNormalDot > 0.95);

  // 3c. Steep vertical neck (75 deg and 85 deg rising into forward head arch)
  for (const deg of [60, 75, 85]) {
    const rad = (deg * Math.PI) / 180;
    const steepNeck = [
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 12 * Math.sin(rad), z: 12 * Math.cos(rad) },
      { x: 0, y: 26 * Math.sin(rad), z: 26 * Math.cos(rad) },
      { x: 0, y: 34 * Math.sin(rad), z: 34 * Math.cos(rad) + 4 },
    ];
    const frames = sampleTransportCurve(steepNeck, { stepVoxels: 0.35 });
    const stats = measureFrameContinuity(frames);
    assert.equal(stats.hasFlip, false, `steep ${deg} deg neck must not flip`);
    assert.ok(stats.maxOrthoError < 1e-10);
    assert.ok(stats.totalTwistRad < 1e-5);
    // Lateral right vector stays locked to +X throughout sagittal curve
    for (const f of frames) {
      assert.ok(Math.abs(f.R[0] - 1) < 1e-6 && Math.abs(f.R[1]) < 1e-6 && Math.abs(f.R[2]) < 1e-6);
    }
  }

  // 3d. Reverse S-bend (lateral X-Z S-curve + sagittal Y-Z swan S-neck) vs classical Frenet
  const lateralSCurve = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    lateralSCurve.push({
      x: Math.sin(t * Math.PI * 2) * 12,
      y: 0,
      z: t * 50,
    });
  }
  const rmFrames = computeParallelTransportFrames(lateralSCurve, { normalHint: [0, 1, 0] });
  const rmStats = measureFrameContinuity(rmFrames);
  assert.equal(rmStats.hasFlip, false, 'Parallel-transport must not flip at S-curve inflection');
  assert.ok(rmStats.totalTwistRad < 1e-5);
  assert.ok(rmStats.minNormalDot > 0.999, 'Dorsal normal stays upright +Y across lateral S-bend');

  const frenetFrames = computeFrenetFrames(lateralSCurve);
  const frenetStats = measureFrameContinuity(frenetFrames);
  assert.equal(frenetStats.hasFlip, true, 'Classical Frenet must exhibit flip at S-curve inflection for contrast');

  // Sagittal reverse S-bend (swan/deer neck curving back then up then forward)
  const sagittalSBend = [
    { x: 0, y: 0, z: 0 },
    { x: 0, y: 8, z: -5 },
    { x: 0, y: 20, z: -2 },
    { x: 0, y: 32, z: 5 },
    { x: 0, y: 35, z: 12 },
  ];
  const sNeckFrames = sampleTransportCurve(sagittalSBend, { stepVoxels: 0.35 });
  const sNeckStats = measureFrameContinuity(sNeckFrames);
  assert.equal(sNeckStats.hasFlip, false, 'Sagittal S-neck must have zero flip');
  assert.ok(sNeckStats.maxOrthoError < 1e-10);
  assert.ok(sNeckStats.minNormalDot > 0.96);

  // 3e. Input validation & edge helpers
  assert.throws(() => sampleTransportCurve([{ x: 0, y: 0, z: 0 }]), RangeError);
  assert.throws(() => sampleTransportCurve([{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }]), RangeError);
  assert.throws(() => sampleTransportCurve([{ x: NaN, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }]), RangeError);

  const initX = initialTransportFrame([1, 0, 0], { normalHint: [0, 1, 0] });
  assert.ok(Math.abs(v3Dot(initX.N, [0, 1, 0]) - 1) < 1e-9);
  const transported = parallelTransportVector([1, 0, 0], [0, 0, 1], [0, 1, 0]);
  assert.ok(Math.abs(v3Len(transported) - 1) < 1e-12);
  assert.ok(Math.abs(v3Dot(transported, [0, 1, 0])) < 1e-12);
});

// ============================================================================
// 4. Zero cos(theta) Twig-Neck Collapse on Steep 60-90 deg Necks & S-Bends
// ============================================================================

test('sweepTransportTube eliminates cos(theta) twig collapse on 60, 75, 85, and 90 deg vertical necks', () => {
  const rx = 6;
  const ryTop = 7;
  const ryBot = 6;
  const expectedDepth = ryTop + ryBot; // 13 voxels perpendicular to spine!
  const expectedWidth = rx * 2;        // 12 voxels lateral!

  for (const deg of [0, 60, 75, 85, 90]) {
    const rad = (deg * Math.PI) / 180;
    const len = 36;
    const pts = [
      { x: 0, y: 0, z: 0, rx, ryTop, ryBot, p: 2.2, dorsalKeel: 0, ventralKeel: 0, pearBias: 0, flankFlat: 0 },
      { x: 0, y: len * Math.sin(rad), z: len * Math.cos(rad), rx, ryTop, ryBot, p: 2.2, dorsalKeel: 0, ventralKeel: 0, pearBias: 0, flankFlat: 0 },
    ];
    const vox = createVoxelMap();
    const samples = sweepTransportTube(vox.point, pts, 0xa07040, { linear: true, capStart: false, capEnd: false });
    const mid = samples[Math.floor(samples.length / 2)];

    // Measure actual voxel cross-section span perpendicular to spine at midpoint slab |wTan| <= 0.75
    let minU = Infinity;
    let maxU = -Infinity;
    let minV = Infinity;
    let maxV = -Infinity;
    for (const v of vox.map.values()) {
      const dx = v.x - mid.x;
      const dy = v.y - mid.y;
      const dz = v.z - mid.z;
      const wTan = dx * mid.T[0] + dy * mid.T[1] + dz * mid.T[2];
      if (Math.abs(wTan) > 0.75) continue;
      const uLat = dx * mid.R[0] + dy * mid.R[1] + dz * mid.R[2];
      const vDor = dx * mid.N[0] + dy * mid.N[1] + dz * mid.N[2];
      if (uLat < minU) minU = uLat;
      if (uLat > maxU) maxU = uLat;
      if (vDor < minV) minV = vDor;
      if (vDor > maxV) maxV = vDor;
    }

    const measuredDepth = maxV - minV + 1;
    const measuredWidth = maxU - minU + 1;
    assert.ok(
      Math.abs(measuredDepth - expectedDepth) <= 1.6,
      `At ${deg} deg, perpendicular voxel depth ${measuredDepth.toFixed(2)} must stay near ${expectedDepth} (zero cos(theta) collapse)`
    );
    assert.ok(
      Math.abs(measuredWidth - expectedWidth) <= 1.6,
      `At ${deg} deg, lateral voxel width ${measuredWidth.toFixed(2)} must stay near ${expectedWidth}`
    );
    // Explicitly assert steep necks are far thicker than old world-Z cos(theta) collapse
    if (deg >= 75) {
      const legacyCollapsedDepth = expectedDepth * Math.cos(rad);
      assert.ok(measuredDepth > legacyCollapsedDepth * 2.5, `At ${deg} deg must crush legacy cos(theta) collapse`);
    }
    assert.equal(countConnectedComponents6(vox.map), 1, `At ${deg} deg swept tube must be single connected solid`);
  }
});

test('sweepTransportTube: S-bend connectivity, cap styles, and cut planes work cleanly', () => {
  // Reverse S-bend tube must form one unbroken connected solid with no pinch at inflection
  const sCurve = [
    { x: 0, y: 0, z: 0, rx: 4.5, ryTop: 5.0, ryBot: 4.5, station: 'arched_neck' },
    { x: 0, y: 10, z: -4, rx: 4.2, ryTop: 4.8, ryBot: 4.2, station: 'arched_neck' },
    { x: 0, y: 22, z: 0, rx: 3.8, ryTop: 4.4, ryBot: 3.8, station: 'slender_neck' },
    { x: 0, y: 30, z: 8, rx: 3.6, ryTop: 4.0, ryBot: 3.6, station: 'slender_neck' },
  ];
  const sVox = createVoxelMap();
  sweepTransportTube(sVox.point, sCurve, 0x996633, { capStart: 'hemisphere', capEnd: 'dome' });
  assert.ok(sVox.map.size > 1500);
  assert.equal(countConnectedComponents6(sVox.map), 1, 'S-bend tube must be a single connected component');

  // Verify cut planes clip voxels strictly below the plane
  const cutVox = createVoxelMap();
  sweepTransportTube(
    cutVox.point,
    [
      { x: 0, y: 0, z: 0, rx: 5, ryTop: 5, ryBot: 5 },
      { x: 0, y: 0, z: 20, rx: 5, ryTop: 5, ryBot: 5 },
    ],
    0x778899,
    {
      linear: true,
      capStart: true,
      capEnd: true,
      startCutPlane: { point: [0, 0, 3], normal: [0, 0, 1] },
      endCutPlane: { point: [0, 0, 17], normal: [0, 0, -1] },
    }
  );
  assert.ok(cutVox.map.size > 500);
  for (const v of cutVox.map.values()) {
    assert.ok(v.z >= 3 && v.z <= 17, `Voxel z=${v.z} should respect startCutPlane/endCutPlane`);
  }

  // Verify evalEndCapShrink styles
  assert.equal(evalEndCapShrink(1, 5, false), 0);
  assert.equal(evalEndCapShrink(1, 5, 'flat'), 0);
  assert.ok(evalEndCapShrink(2, 5, 'hemisphere') > 0.8);
  assert.ok(evalEndCapShrink(5.2, 5, 'dome') > 0);
  assert.ok(evalEndCapShrink(2, 5, 'bevel') > 0.3);
});

// ============================================================================
// 5. AnatomicalSections: Non-Elliptical Superellipse, Presets & Relief Fields
// ============================================================================

test('AnatomicalSections: superellipse, keels, flankFlatness, croupSplit, independent exponents, presets, and relief', () => {
  // Check required station presets & alias properties
  for (const key of ['chest_keel', 'withers_crest', 'deep_ribcage', 'tucked_flank', 'muscular_croup', 'avian_keel', 'canid_chest']) {
    const st = ANATOMY_STATIONS[key];
    assert.ok(st, `Missing station preset: ${key}`);
    assert.equal(Object.isFrozen(st), true);
    assert.equal(st.flankFlat, st.flankFlatness);
    assert.equal(st.croupGroove, st.croupSplit);
  }

  // Dorsal keel pinches upper ridge narrower than mid-flank and narrower than zero-keel control
  const withersSec = { rx: 12, ryTop: 14, ryBot: 12, ...ANATOMY_STATIONS.withers_crest };
  const noKeelSec = { ...withersSec, dorsalKeel: 0 };
  const findHalfWidth = (sec, vDor) => {
    let w = 0;
    for (let u = 0; u <= 25; u += 0.25) {
      if (evalAnatomicalSection(u, vDor, sec).inside) w = u;
    }
    return w;
  };
  const midW = findHalfWidth(withersSec, 0);
  const crestW = findHalfWidth(withersSec, 11);
  const noKeelCrestW = findHalfWidth(noKeelSec, 11);
  assert.ok(crestW < midW * 0.60, `withers dorsalKeel must narrow ridge (${crestW} vs ${midW})`);
  assert.ok(crestW < noKeelCrestW * 0.78, `withers dorsalKeel must pinch ridge vs zero-keel (${crestW} vs ${noKeelCrestW})`);

  // Ventral keel narrows sternum / avian pectoral keel
  const avianSec = { rx: 10, ryTop: 8, ryBot: 12, ...ANATOMY_STATIONS.avian_keel };
  const upperBreastW = findHalfWidth(avianSec, 3);
  const lowerKeelW = findHalfWidth(avianSec, -9);
  assert.ok(lowerKeelW < upperBreastW * 0.50, `avian ventralKeel must sharpen sternum (${lowerKeelW} vs ${upperBreastW})`);

  // Flank flatness widens mid-flank diagonal shoulder compared to plain ellipse (p=2)
  const plainEllipse = { rx: 12, ryTop: 12, ryBot: 12, p: 2.0, dorsalKeel: 0, ventralKeel: 0, pearBias: 0, croupSplit: 0, flankFlatness: 0 };
  const flatRibcage = { rx: 12, ryTop: 12, ryBot: 12, p: 2.6, dorsalKeel: 0, ventralKeel: 0, pearBias: 0, croupSplit: 0, flankFlatness: 0.6 };
  const diagPlain = evalAnatomicalSection(10.5, 4.5, plainEllipse);
  const diagFlat = evalAnatomicalSection(10.5, 4.5, flatRibcage);
  assert.ok(diagFlat.rho < diagPlain.rho, 'flankFlatness + p>2 must fill out flat ribcage walls vs plain ellipse');

  // Croup split creates twin gluteal humps taller than midline cleft at u = 0
  const croupSec = { rx: 14, ryTop: 14, ryBot: 14, p: 2.45, dorsalKeel: 0, ventralKeel: 0.1, pearBias: 0.1, croupSplit: 0.22, flankFlatness: 0.3 };
  const findTopY = (sec, uLat) => {
    let top = 0;
    for (let v = 0; v <= 22; v += 0.2) {
      if (evalAnatomicalSection(uLat, v, sec).inside) top = v;
    }
    return top;
  };
  const midlineTop = findTopY(croupSec, 0);
  const glutealTop = findTopY(croupSec, 14 * 0.44);
  assert.ok(glutealTop > midlineTop + 1.0, `croupSplit twin humps (${glutealTop}) must rise above midline cleft (${midlineTop})`);

  // Independent superellipse exponents pU != pV (|u/a|^n_u + |v/b|^n_v <= 1)
  const boxyU = { rx: 10, ryTop: 10, ryBot: 10, pU: 3.6, pV: 1.6, dorsalKeel: 0, ventralKeel: 0, pearBias: 0, flankFlat: 0 };
  const boxyV = { rx: 10, ryTop: 10, ryBot: 10, pU: 1.6, pV: 3.6, dorsalKeel: 0, ventralKeel: 0, pearBias: 0, flankFlat: 0 };
  assert.equal(evalAnatomicalSection(6.4, 8.4, boxyU).inside, true);
  assert.equal(evalAnatomicalSection(6.4, 8.4, boxyV).inside, false);
  assert.equal(evalAnatomicalSection(8.4, 6.4, boxyV).inside, true);
  assert.equal(evalAnatomicalSection(8.4, 6.4, boxyU).inside, false);

  // Monotone Hermite anatomicalProfile does not overshoot peak extrema
  const prof = anatomicalProfile([
    { z: -20, cy: 40, rx: 6, ryTop: 8, ryBot: 8, station: 'muscular_croup' },
    { z: 0, cy: 42, rx: 14, ryTop: 16, ryBot: 15, station: 'deep_ribcage' },
    { z: 20, cy: 40, rx: 6, ryTop: 8, ryBot: 8, station: 'chest_keel' },
  ]);
  for (let z = -20; z <= 20; z++) {
    const s = prof(z);
    assert.ok(s.rx <= 14.0001 && s.rx >= 5.9999, `Monotone profile rx overshoot at z=${z}: ${s.rx}`);
    assert.equal(s.flankFlat, s.flankFlatness);
    assert.equal(s.croupGroove, s.croupSplit);
  }

  // Deterministic coatFlowRelief and woolLockField
  assert.equal(hash3(3, 7, -5, 11), hash3(3, 7, -5, 11));
  assert.equal(valueNoise3D(1.2, 3.4, -5.6, 7), valueNoise3D(1.2, 3.4, -5.6, 7));
  const coatA = coatFlowRelief(5, 12, -3, 0.6, 0.14, 7);
  const coatB = coatFlowRelief(5, 12, -3, 0.6, 0.14, 7);
  assert.equal(coatA, coatB);
  assert.ok(Math.abs(coatA) <= 1.2);

  let minTuft = 1;
  let maxTuft = -1;
  let minDisp = Infinity;
  let maxDisp = -Infinity;
  for (let z = -12; z <= 12; z += 2) {
    for (let y = -8; y <= 8; y += 2) {
      const w = woolLockField(10, y, z, { amp: 2.6, lockSize: 5.5, seed: 31 });
      minTuft = Math.min(minTuft, w.tuftVal);
      maxTuft = Math.max(maxTuft, w.tuftVal);
      minDisp = Math.min(minDisp, w.disp);
      maxDisp = Math.max(maxDisp, w.disp);
    }
  }
  assert.ok(maxTuft - minTuft > 0.8, 'woolLockField must produce real lock crown/crease contrast');
  assert.ok(maxDisp - minDisp > 1.5, 'woolLockField must produce radial lock relief');
});

// ============================================================================
// 6. Joint Collars & Socket Plugs at LOD0 and LOD1
// ============================================================================

test('Joint collars (loftAnatomicalPlug & sculptTransportJointCollar) stay inset and solid at LOD0 and LOD1', () => {
  const prof = anatomicalProfile([
    { z: -20, cy: 20, rx: 12, ryTop: 14, ryBot: 13, station: 'muscular_croup' },
    { z: 0, cy: 20, rx: 14, ryTop: 16, ryBot: 15, station: 'deep_ribcage' },
    { z: 20, cy: 20, rx: 11, ryTop: 13, ryBot: 12, station: 'chest_keel' },
  ]);

  // Verify collar length formula & inset shrinkage
  const len = computeJointCollarLength(16, 0.35, 2);
  assert.ok(len >= Math.ceil(16 * Math.tan(0.35)) + 2);
  const sec0 = prof(0);
  const insetSec = computeJointCollarSection(sec0, prof(-3), 0.5);
  assert.ok(insetSec.rx < sec0.rx && insetSec.ryTop < sec0.ryTop && insetSec.ryBot < sec0.ryBot);

  // Build axial anatomical plug inside a VoxelCraftGrid and verify LOD0 + LOD1 survival
  const gAxial = new VoxelCraftGrid(44, 44, 44, { voxelSizeMeters: 0.02 });
  const plugInfo = loftAnatomicalPlug(
    (x, y, z, c) => gAxial.set(x + 22, y, z + 22, c),
    prof,
    0,
    -1,
    0.35,
    0x775533,
    2
  );
  assert.ok(plugInfo.length >= 8);
  const gAxialLod1 = gAxial.downsample(2);
  const meshAxial0 = gAxial.meshWithBakedAO();
  const meshAxial1 = gAxialLod1.meshWithBakedAO();
  assert.ok(meshAxial0.stats.solidVoxels > 1000);
  assert.ok(meshAxial1.stats.solidVoxels > 120, 'Axial collar must remain solid after LOD1 downsample(2)');

  // Build steep 70-degree parallel-transport neck collar and verify LOD0 + LOD1 survival
  const gNeck = new VoxelCraftGrid(48, 64, 48, { voxelSizeMeters: 0.02 });
  const neckSamples = sweepTransportTube(
    (x, y, z, c) => gNeck.set(x + 24, y + 12, z + 24, c),
    [
      { x: 0, y: 10, z: 0, rx: 8, ryTop: 9, ryBot: 8, station: 'arched_neck' },
      { x: 0, y: 28, z: 6, rx: 7, ryTop: 8, ryBot: 7, station: 'arched_neck' },
      { x: 0, y: 42, z: 12, rx: 6, ryTop: 7, ryBot: 6, station: 'slender_neck' },
    ],
    0x886644,
    {
      capStart: false,
      startCollar: { bendRad: 0.40, lodStep: 2, color: 0x553322 },
      endCollar: { bendRad: 0.35, lodStep: 2, color: 0x553322 },
    }
  );
  // Also invoke sculptTransportJointCollar directly to verify return structure
  const collarRes = sculptTransportJointCollar(
    (x, y, z, c) => gNeck.set(x + 24, y + 12, z + 24, c),
    neckSamples[0],
    -1,
    0.4,
    0x443322,
    { lodStep: 2 }
  );
  assert.ok(collarRes.length >= 5);
  // Collar must extend downward-and-back below y=10 along -T
  assert.ok(collarRes.end[1] < 8);
  const gNeckLod1 = gNeck.downsample(2);
  assert.ok(gNeckLod1.meshWithBakedAO().stats.solidVoxels > 300);
});

// ============================================================================
// 7. Option B Lateral Eyes (Recessed Socket + eye_cornea + eyelid_skin + Metadata)
// ============================================================================

test('sculptOptionBLateralEyes: recessed orbital socket, semantic channels, pupil variants, and pure-data metadata', () => {
  for (const pupilShape of ['HorizontalRect', 'Round', 'VerticalSlit']) {
    const g = new VoxelCraftGrid(24, 24, 24, { voxelSizeMeters: 0.015 });
    const ox = -12;
    const oy = 0;
    const oz = 0;
    const point = (x, y, z, c, m) => (m !== undefined ? g.set(x - ox, y - oy, z - oz, c, m) : g.set(x - ox, y - oy, z - oz, c));
    const clear = (x, y, z) => g.clear(x - ox, y - oy, z - oz);

    // Fill head skull block first so orbital carving can be verified
    g.box(4, 4, 4, 20, 20, 20, 0x886644, 'matte_voxel');

    const sockets = sculptOptionBLateralEyes({
      point,
      clear,
      headPivot: [0, 10, 10],
      voxelSize: 0.015,
      eyeXAbs: 8,
      eyeY: 12,
      eyeZ: 12,
      halfLenZ: pupilShape === 'Round' ? 1 : 2,
      halfH: 1,
      pupilShape,
      irisHex: 0x9b6228,
      irisBrightHex: 0xd08c3e,
      eyelidHex: 0x383f4a,
      browHex: 0x554433,
    });

    assert.equal(sockets.length, 2);
    assert.equal(Object.isFrozen(sockets), true);
    assert.deepEqual(sockets.map((s) => s.side), ['L', 'R']);
    assert.deepEqual(sockets[0].facing, [-1, 0, 0]);
    assert.deepEqual(sockets[1].facing, [1, 0, 0]);
    assert.equal(sockets[0].pupilShape, pupilShape);
    assert.equal(sockets[0].lod0Style, 'option2_flush_rpg');
    assert.equal(sockets[0].lod1Style, 'option1_micro_iris');

    // Verify 1-voxel recessed orbit: outer surface at x=+/-8 is cleared, cornea at x=+/-7 is solid
    assert.equal(g.isSolid(8 - ox, 12 - oy, 12 - oz), 0, 'Right outer orbital surface must be recessed/cleared');
    assert.equal(g.isSolid(-8 - ox, 12 - oy, 12 - oz), 0, 'Left outer orbital surface must be recessed/cleared');
    assert.equal(g.isSolid(7 - ox, 12 - oy, 12 - oz), 1, 'Right eye_cornea plane must be solid');
    assert.equal(g.isSolid(-7 - ox, 12 - oy, 12 - oz), 1, 'Left eye_cornea plane must be solid');

    // Verify semantic material keys registered cleanly
    assert.ok(g.materialKeys.includes('eye_cornea'), 'head grid must register eye_cornea channel');
    assert.ok(g.materialKeys.includes('eyelid_skin'), 'head grid must register eyelid_skin channel');
  }
});

// ============================================================================
// 8. End-to-End 4+ Animal Archetypes (Horse, Deer, Sheep, Bird, Canid) @ LOD0 + LOD1
// ============================================================================

function buildHorseArchetype(ctx) {
  const vs = 0.025;
  const r = createZeroThreeRig('test_archetype_horse', vs, ctx, { lodStep: 2 });
  const part = createAnatomicalSculptor(r);
  const trunk = anatomicalProfile([
    { z: -26, cy: 44, rx: 4, ryTop: 5, ryBot: 5, station: 'muscular_croup' },
    { z: -18, cy: 44, rx: 10, ryTop: 11, ryBot: 12, station: 'muscular_croup', croupSplit: 0.18 },
    { z: -6, cy: 42, rx: 9, ryTop: 10, ryBot: 11, station: 'tucked_flank' },
    { z: 10, cy: 42, rx: 10.5, ryTop: 14.5, ryBot: 13.5, station: 'withers_crest', dorsalKeel: 0.48 },
    { z: 22, cy: 41, rx: 8.5, ryTop: 11, ryBot: 12, station: 'chest_keel', ventralKeel: 0.38 },
    { z: 26, cy: 41, rx: 4, ryTop: 5, ryBot: 5, station: 'chest_keel' },
  ]);
  const coatRelief = (x, y, z) => coatFlowRelief(x, y, z, 0.4, 0.16, 7);
  let sockets = [];

  part('pelvis', 'root', [0, 44, -14], [-14, 28, -30], [14, 60, 2], (draw) => {
    draw.loft(trunk, -26, 0, () => 0xa2aab5, { relief: coatRelief, maxReliefPad: 1.5 });
  });
  part('torso', 'pelvis', [0, 42, 0], [-14, 26, -8], [14, 60, 30], (draw) => {
    draw.plug(trunk, 0, -1, 0.30, 0x6e7784, 2);
    draw.loft(trunk, 0, 26, () => 0xa2aab5, { relief: coatRelief, maxReliefPad: 1.5 });
  });
  part('neck_0', 'torso', [0, 44, 20], [-11, 34, 12], [11, 76, 42], (draw) => {
    draw.sweep(
      [
        { x: 0, y: 42, z: 18, rx: 7.5, ryTop: 9.5, ryBot: 8.5, station: 'arched_neck' },
        { x: 0, y: 55, z: 25, rx: 6.2, ryTop: 8.2, ryBot: 7.0, station: 'arched_neck' },
        { x: 0, y: 67, z: 33, rx: 5.0, ryTop: 6.5, ryBot: 5.6, station: 'arched_neck' },
      ],
      () => 0x8e97a3,
      { startCollar: { bendRad: 0.35, lodStep: 2, color: 0x565f6c } }
    );
  });
  part('head', 'neck_0', [0, 67, 33], [-9, 54, 26], [9, 76, 52], (draw) => {
    draw.sweep(
      [
        { x: 0, y: 68, z: 31, rx: 6.0, ryTop: 6.0, ryBot: 5.8, station: 'head_cranium' },
        { x: 0, y: 64, z: 40, rx: 4.8, ryTop: 4.5, ryBot: 4.6, station: 'head_muzzle' },
        { x: 0, y: 59, z: 48, rx: 3.4, ryTop: 3.2, ryBot: 3.2, station: 'head_muzzle' },
      ],
      () => 0xa2aab5
    );
    sockets = sculptOptionBLateralEyes({
      point: draw.point,
      clear: draw.clear,
      headPivot: [0, 67, 33],
      voxelSize: vs,
      eyeXAbs: 6,
      eyeY: 67,
      eyeZ: 36,
      halfLenZ: 2,
      halfH: 1,
    });
  });
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    part(`leg_F${side}_upper`, 'torso', [s * 8, 36, 16], [s < 0 ? -15 : 1, 14, 8], [s < 0 ? -1 : 15, 44, 24], (draw) => {
      draw.limb(
        [
          { x: s * 8, y: 40, z: 16, rxLat: 4.2, rxMed: 3.6, rFront: 4.5, rBack: 4.8 },
          { x: s * 8, y: 20, z: 16, rxLat: 3.0, rxMed: 2.8, rFront: 3.2, rBack: 3.5 },
        ],
        () => 0x8e97a3,
        { sideSign: s }
      );
    });
    part(`leg_F${side}_lower`, `leg_F${side}_upper`, [s * 8, 20, 16], [s < 0 ? -15 : 1, 0, 8], [s < 0 ? -1 : 15, 24, 26], (draw) => {
      draw.limb(
        [
          { x: s * 8, y: 21, z: 16, rxLat: 2.9, rxMed: 2.7, rFront: 3.0, rBack: 3.2 },
          { x: s * 8, y: 7, z: 16, rxLat: 2.6, rxMed: 2.5, rFront: 2.6, rBack: 2.9 },
        ],
        () => 0x4a525d,
        { sideSign: s }
      );
      draw.hoof({
        cx: s * 8,
        cz: 16,
        fetlockY: 7,
        pasternR: 2.5,
        hoofRadiusX: 3.4,
        hoofLenBack: 2.6,
        hoofLenFront: 4.2,
        hoofHeight: 4,
        pasternFwd: 2.0,
        cloven: false,
        horseshoe: true,
        fetlockTuft: true,
        colors: { pastern: 0x303640, hoofDark: 0x20242c, hoofRim: 0x49505c, hoofShoe: 0x7e8795, fetlockHair: 0x5c6472 },
      });
    });
  }
  return { built: r.complete(), sockets };
}

function buildDeerArchetype(ctx) {
  const vs = 0.02;
  const r = createZeroThreeRig('test_archetype_deer', vs, ctx, { lodStep: 2 });
  const part = createAnatomicalSculptor(r);
  const trunk = anatomicalProfile([
    { z: -20, cy: 36, rx: 3.5, ryTop: 4.5, ryBot: 4.5, station: 'muscular_croup' },
    { z: -12, cy: 36, rx: 7.5, ryTop: 8.5, ryBot: 9.0, station: 'muscular_croup', croupSplit: 0.14 },
    { z: 0, cy: 34, rx: 7.0, ryTop: 8.5, ryBot: 9.8, station: 'deep_ribcage', flankFlatness: 0.60 },
    { z: 12, cy: 35, rx: 7.4, ryTop: 10.6, ryBot: 10.8, station: 'withers_crest', dorsalKeel: 0.46 },
    { z: 20, cy: 35, rx: 4.0, ryTop: 5.5, ryBot: 5.5, station: 'chest_keel' },
  ]);
  let sockets = [];

  part('pelvis', 'root', [0, 36, -10], [-12, 22, -24], [12, 48, 2], (draw) => {
    draw.loft(trunk, -20, 0, () => 0xa45428);
  });
  part('torso', 'pelvis', [0, 35, 0], [-12, 22, -6], [12, 49, 24], (draw) => {
    draw.plug(trunk, 0, -1, 0.28, 0x6f3519, 2);
    draw.loft(trunk, 0, 20, () => 0xa45428);
  });
  // Steep 78-degree slender cervid neck (classic cos(theta) torture test!)
  part('neck_0', 'torso', [0, 37, 16], [-9, 28, 10], [9, 72, 30], (draw) => {
    draw.sweep(
      [
        { x: 0, y: 36, z: 15, rx: 5.2, ryTop: 6.0, ryBot: 6.0, station: 'slender_neck' },
        { x: 0, y: 50, z: 18, rx: 4.2, ryTop: 5.0, ryBot: 4.8, station: 'slender_neck' },
        { x: 0, y: 64, z: 21, rx: 3.6, ryTop: 4.2, ryBot: 4.0, station: 'slender_neck' },
      ],
      () => 0xa45428,
      { startCollar: { bendRad: 0.35, lodStep: 2, color: 0x6f3519 } }
    );
  });
  part('head', 'neck_0', [0, 64, 21], [-14, 56, 12], [14, 86, 38], (draw) => {
    draw.sweep(
      [
        { x: 0, y: 65, z: 20, rx: 5.0, ryTop: 4.8, ryBot: 4.8, station: 'head_cranium' },
        { x: 0, y: 63, z: 28, rx: 3.6, ryTop: 3.4, ryBot: 3.4, station: 'head_muzzle' },
        { x: 0, y: 61, z: 34, rx: 2.4, ryTop: 2.2, ryBot: 2.2, station: 'head_muzzle' },
      ],
      () => 0xa45428
    );
    // Branching antlers via 3D parallel-transport tube sweep
    for (const s of [-1, 1]) {
      draw.sweep(
        [
          { x: s * 2, y: 69, z: 21, rx: 1.5, ry: 1.5 },
          { x: s * 7, y: 76, z: 18, rx: 1.4, ry: 1.4 },
          { x: s * 10, y: 83, z: 22, rx: 1.1, ry: 1.1 },
        ],
        () => 0xc2ab88
      );
    }
    sockets = sculptOptionBLateralEyes({
      point: draw.point,
      clear: draw.clear,
      headPivot: [0, 64, 21],
      voxelSize: vs,
      eyeXAbs: 5,
      eyeY: 65,
      eyeZ: 24,
      halfLenZ: 1,
      halfH: 1,
    });
  });
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    part(`leg_F${side}_lower`, 'torso', [s * 6, 30, 12], [s < 0 ? -12 : 0, 0, 5], [s < 0 ? 0 : 12, 34, 21], (draw) => {
      draw.limb(
        [
          { x: s * 6, y: 31, z: 12, rxLat: 2.8, rxMed: 2.5, rFront: 3.0, rBack: 3.2 },
          { x: s * 6, y: 6, z: 12, rxLat: 2.2, rxMed: 2.1, rFront: 2.3, rBack: 2.5 },
        ],
        () => 0x884824,
        { sideSign: s }
      );
      draw.hoof({
        cx: s * 6,
        cz: 12,
        fetlockY: 6,
        pasternR: 2.1,
        hoofRadiusX: 2.7,
        hoofLenBack: 2.0,
        hoofLenFront: 3.4,
        hoofHeight: 4,
        pasternFwd: 1.6,
        cloven: true,
        dewclaws: true,
        colors: { pastern: 0x3a2216, hoofDark: 0x1a1716, hoofRim: 0x352e2a },
      });
    });
  }
  return { built: r.complete(), sockets };
}

function buildSheepArchetype(ctx) {
  const vs = 0.02;
  const r = createZeroThreeRig('test_archetype_sheep', vs, ctx, { lodStep: 2 });
  const part = createAnatomicalSculptor(r);
  const wool = (x, y, z) => woolLockField(x, y, z, { amp: 2.0, lockSize: 4.8, droop: 0.4, seed: 31 });
  const trunk = anatomicalProfile([
    { z: -18, cy: 28, rx: 4.5, ryTop: 5.5, ryBot: 5.5, station: 'wool_fleece' },
    { z: -10, cy: 28, rx: 9.5, ryTop: 10.2, ryBot: 11.2, station: 'wool_fleece', flankFlatness: 0.54 },
    { z: 6, cy: 29, rx: 9.8, ryTop: 10.6, ryBot: 11.4, station: 'wool_fleece', flankFlatness: 0.56 },
    { z: 16, cy: 30, rx: 6.5, ryTop: 7.5, ryBot: 8.0, station: 'chest_keel' },
  ]);
  let sockets = [];

  part('pelvis', 'root', [0, 28, -8], [-15, 13, -23], [15, 44, 2], (draw) => {
    draw.loft(trunk, -18, 0, (_x, _y, _z, _v, _u, info) => (info.tuftVal > 0 ? 0xf7f2e6 : 0xd9cdb2), {
      relief: wool,
      maxReliefPad: 2.8,
    });
  });
  part('torso', 'pelvis', [0, 29, 0], [-15, 13, -6], [15, 45, 22], (draw) => {
    draw.plug(trunk, 0, -1, 0.28, 0xb9aa8e, 2);
    draw.loft(trunk, 0, 16, (_x, _y, _z, _v, _u, info) => (info.tuftVal > 0 ? 0xf7f2e6 : 0xd9cdb2), {
      relief: wool,
      maxReliefPad: 2.8,
    });
  });
  part('head', 'torso', [0, 35, 18], [-15, 24, 10], [15, 48, 36], (draw) => {
    draw.sweep(
      [
        { x: 0, y: 35, z: 16, rx: 5.6, ryTop: 5.8, ryBot: 5.4, station: 'head_cranium' },
        { x: 0, y: 33, z: 25, rx: 4.2, ryTop: 4.0, ryBot: 3.8, station: 'head_muzzle' },
        { x: 0, y: 31, z: 31, rx: 3.0, ryTop: 2.8, ryBot: 2.6, station: 'head_muzzle' },
      ],
      () => 0x222328
    );
    // Curled Scottish Blackface ram horns (tight 3D spiral via parallel transport)
    for (const s of [-1, 1]) {
      draw.sweep(
        [
          { x: s * 3, y: 40, z: 19, rx: 2.0, ry: 2.2 },
          { x: s * 9, y: 41, z: 15, rx: 1.9, ry: 2.0 },
          { x: s * 11, y: 35, z: 15, rx: 1.7, ry: 1.8 },
          { x: s * 10, y: 31, z: 21, rx: 1.4, ry: 1.5 },
        ],
        () => 0x8a7252
      );
    }
    sockets = sculptOptionBLateralEyes({
      point: draw.point,
      clear: draw.clear,
      headPivot: [0, 35, 18],
      voxelSize: vs,
      eyeXAbs: 5,
      eyeY: 35,
      eyeZ: 21,
      halfLenZ: 1,
      halfH: 1,
      irisHex: 0xc89226,
      irisBrightHex: 0xedb83c,
    });
  });
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    part(`leg_F${side}_lower`, 'torso', [s * 6, 20, 10], [s < 0 ? -12 : 0, 0, 4], [s < 0 ? 0 : 12, 23, 18], (draw) => {
      draw.limb(
        [
          { x: s * 6, y: 21, z: 10, rxLat: 2.6, rxMed: 2.4, rFront: 2.6, rBack: 2.8 },
          { x: s * 6, y: 5, z: 10, rxLat: 2.2, rxMed: 2.1, rFront: 2.2, rBack: 2.4 },
        ],
        () => 0x222328,
        { sideSign: s }
      );
      draw.hoof({
        cx: s * 6,
        cz: 10,
        fetlockY: 5,
        pasternR: 2.0,
        hoofRadiusX: 2.6,
        hoofLenBack: 2.0,
        hoofLenFront: 3.0,
        hoofHeight: 3,
        pasternFwd: 1.4,
        cloven: true,
        dewclaws: true,
        colors: { pastern: 0x222328, hoofDark: 0x1a191c, hoofRim: 0x343239 },
      });
    });
  }
  return { built: r.complete(), sockets };
}

function buildAvianAndCanidArchetypes(ctx) {
  // 4a. Avian (Swan / Crane with avian_keel sternum + steep reverse S-bend neck + Round Option B eyes)
  const vsBird = 0.018;
  const rBird = createZeroThreeRig('test_archetype_avian', vsBird, ctx, { lodStep: 2 });
  const pBird = createAnatomicalSculptor(rBird);
  const birdTrunk = anatomicalProfile([
    { z: -16, cy: 26, rx: 3.0, ryTop: 3.2, ryBot: 3.0, station: 'avian_keel' },
    { z: -4, cy: 27, rx: 8.2, ryTop: 6.8, ryBot: 8.5, station: 'avian_keel', ventralKeel: 0.46 },
    { z: 8, cy: 28, rx: 7.8, ryTop: 6.5, ryBot: 9.0, station: 'avian_keel', ventralKeel: 0.48 },
    { z: 16, cy: 29, rx: 3.8, ryTop: 4.0, ryBot: 4.2, station: 'chest_keel' },
  ]);
  let birdSockets = [];

  pBird('torso', 'root', [0, 27, 0], [-12, 16, -20], [12, 38, 20], (draw) => {
    draw.loft(birdTrunk, -16, 16, () => 0xf2f0eb);
  });
  // Reverse S-bend vertical swan neck!
  pBird('neck_0', 'torso', [0, 31, 13], [-8, 24, 2], [8, 66, 26], (draw) => {
    draw.sweep(
      [
        { x: 0, y: 30, z: 13, rx: 3.8, ryTop: 4.0, ryBot: 4.0, station: 'slender_neck' },
        { x: 0, y: 40, z: 8, rx: 3.2, ryTop: 3.4, ryBot: 3.4, station: 'slender_neck' },
        { x: 0, y: 52, z: 10, rx: 2.9, ryTop: 3.0, ryBot: 3.0, station: 'slender_neck' },
        { x: 0, y: 60, z: 17, rx: 2.8, ryTop: 2.9, ryBot: 2.9, station: 'slender_neck' },
      ],
      () => 0xf2f0eb,
      { startCollar: { bendRad: 0.35, lodStep: 2, color: 0xe2dfd8 } }
    );
  });
  pBird('head', 'neck_0', [0, 60, 17], [-7, 53, 12], [7, 67, 32], (draw) => {
    draw.sweep(
      [
        { x: 0, y: 60, z: 16, rx: 4.0, ryTop: 3.8, ryBot: 3.6, station: 'head_cranium' },
        { x: 0, y: 59, z: 24, rx: 2.5, ryTop: 2.2, ryBot: 2.0, station: 'head_muzzle' },
        { x: 0, y: 58, z: 30, rx: 1.4, ryTop: 1.2, ryBot: 1.2, station: 'head_muzzle' },
      ],
      (_x, _y, z) => (z > 24 ? 0xd97a2b : 0xf2f0eb)
    );
    birdSockets = sculptOptionBLateralEyes({
      point: draw.point,
      clear: draw.clear,
      headPivot: [0, 60, 17],
      voxelSize: vsBird,
      eyeXAbs: 4,
      eyeY: 61,
      eyeZ: 20,
      halfLenZ: 1,
      halfH: 1,
      pupilShape: 'Round',
    });
  });
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    pBird(`leg_${side}`, 'torso', [s * 4, 20, 0], [s < 0 ? -9 : 0, 0, -5], [s < 0 ? 0 : 9, 22, 8], (draw) => {
      draw.limb(
        [
          { x: s * 4, y: 20, z: 0, rxLat: 2.2, rxMed: 2.0, rFront: 2.2, rBack: 2.2 },
          { x: s * 4, y: 2, z: 0, rxLat: 1.8, rxMed: 1.8, rFront: 1.8, rBack: 1.8 },
          { x: s * 4, y: 1, z: 4, rxLat: 2.4, rxMed: 2.4, rFront: 1.5, rBack: 1.5 },
        ],
        () => 0xc96b24,
        { sideSign: s }
      );
    });
  }

  // 4b. Canid (Wolf / Hound with deep canid_chest + sharp canid_tuck + Round Option B eyes)
  const vsCanid = 0.018;
  const rCanid = createZeroThreeRig('test_archetype_canid', vsCanid, ctx, { lodStep: 2 });
  const pCanid = createAnatomicalSculptor(rCanid);
  const canidTrunk = anatomicalProfile([
    { z: -20, cy: 30, rx: 3.5, ryTop: 4.5, ryBot: 4.5, station: 'muscular_croup' },
    { z: -12, cy: 31, rx: 7.0, ryTop: 7.8, ryBot: 7.2, station: 'muscular_croup', croupSplit: 0.12 },
    { z: -2, cy: 31, rx: 6.2, ryTop: 7.0, ryBot: 5.5, station: 'canid_tuck' },
    { z: 10, cy: 29, rx: 7.8, ryTop: 9.2, ryBot: 11.2, station: 'canid_chest' },
    { z: 20, cy: 30, rx: 4.2, ryTop: 5.2, ryBot: 5.5, station: 'chest_keel' },
  ]);
  let canidSockets = [];

  pCanid('pelvis', 'root', [0, 31, -10], [-11, 18, -24], [11, 42, 2], (draw) => {
    draw.loft(canidTrunk, -20, 0, () => 0x6b6762);
  });
  pCanid('torso', 'pelvis', [0, 30, 0], [-11, 15, -6], [11, 42, 24], (draw) => {
    draw.plug(canidTrunk, 0, -1, 0.30, 0x4f4b47, 2);
    draw.loft(canidTrunk, 0, 20, () => 0x6b6762);
  });
  pCanid('head', 'torso', [0, 38, 22], [-9, 30, 14], [9, 48, 38], (draw) => {
    draw.sweep(
      [
        { x: 0, y: 38, z: 20, rx: 5.5, ryTop: 5.2, ryBot: 4.8, station: 'head_cranium' },
        { x: 0, y: 37, z: 28, rx: 3.8, ryTop: 3.4, ryBot: 3.4, station: 'head_muzzle' },
        { x: 0, y: 36, z: 35, rx: 2.4, ryTop: 2.2, ryBot: 2.2, station: 'head_muzzle' },
      ],
      () => 0x6b6762
    );
    canidSockets = sculptOptionBLateralEyes({
      point: draw.point,
      clear: draw.clear,
      headPivot: [0, 38, 22],
      voxelSize: vsCanid,
      eyeXAbs: 5,
      eyeY: 39,
      eyeZ: 24,
      halfLenZ: 1,
      halfH: 1,
      pupilShape: 'Round',
      irisHex: 0xd0a238,
      irisBrightHex: 0xf0c848,
    });
  });
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    pCanid(`leg_F${side}_lower`, 'torso', [s * 5, 22, 12], [s < 0 ? -11 : 0, 0, 6], [s < 0 ? 0 : 11, 25, 20], (draw) => {
      draw.limb(
        [
          { x: s * 5, y: 23, z: 12, rxLat: 2.8, rxMed: 2.5, rFront: 2.8, rBack: 3.0 },
          { x: s * 5, y: 2, z: 12, rxLat: 2.3, rxMed: 2.2, rFront: 2.4, rBack: 2.5 },
          { x: s * 5, y: 1, z: 15, rxLat: 2.7, rxMed: 2.6, rFront: 1.8, rBack: 1.6 },
        ],
        () => 0x585450,
        { sideSign: s }
      );
    });
  }

  return {
    bird: { built: rBird.complete(), sockets: birdSockets },
    canid: { built: rCanid.complete(), sockets: canidSockets },
  };
}

test('4+ animal archetypes (horse, deer, sheep, avian, canid) build cleanly at LOD0 and LOD1', () => {
  const specs = [
    ['horse', (ctx) => buildHorseArchetype(ctx), 0.025],
    ['deer', (ctx) => buildDeerArchetype(ctx), 0.02],
    ['sheep', (ctx) => buildSheepArchetype(ctx), 0.02],
    ['avian', (ctx) => buildAvianAndCanidArchetypes(ctx).bird, 0.018],
    ['canid', (ctx) => buildAvianAndCanidArchetypes(ctx).canid, 0.018],
  ];

  for (const [label, factory, vs] of specs) {
    const lod0 = factory({ lodLevel: 0 });
    const lod1 = factory({ lodLevel: 1 });

    assert.equal(lod0.sockets.length, 2, `${label} must emit 2 Option B eye sockets`);
    assert.ok(lod0.built.stats.solidVoxels > 5000, `${label} LOD0 solid voxels`);
    assert.ok(lod0.built.stats.vertexCount > 1000, `${label} LOD0 vertex count`);
    assert.ok(lod0.built.stats.triangleCount > 500, `${label} LOD0 triangle count`);
    assert.equal(lod0.built.stats.hasBakedAO, true, `${label} must preserve baked AO`);

    // Grounded within 2 voxel layers of y=0
    assert.ok(
      Math.abs(lod0.built.bounds.min.y) <= vs * 2.1,
      `${label} LOD0 must ground near y=0 (got min.y=${lod0.built.bounds.min.y})`
    );

    // LOD1 must succeed with zero empty bones and strictly lower triangle/vertex budget
    assert.ok(lod1.built.stats.solidVoxels > 400, `${label} LOD1 must remain solidly filled`);
    assert.ok(lod1.built.stats.vertexCount > 200, `${label} LOD1 must mesh cleanly`);
    assert.ok(
      lod1.built.stats.triangleCount < lod0.built.stats.triangleCount,
      `${label} LOD1 tris (${lod1.built.stats.triangleCount}) must reduce from LOD0 (${lod0.built.stats.triangleCount})`
    );
    assert.equal(
      lod1.built.nodes.length,
      lod0.built.nodes.length,
      `${label} LOD1 must preserve every skeleton bone`
    );
    assert.ok(
      lod0.built.joints.head.materialKeys.includes('eye_cornea'),
      `${label} head bone must contain eye_cornea semantic channel`
    );
    assert.ok(
      lod0.built.joints.head.materialKeys.includes('eyelid_skin'),
      `${label} head bone must contain eyelid_skin semantic channel`
    );
  }
});
