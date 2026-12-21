import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import { detectThreeImports, stripJsComments } from '../scripts/engineering/check-no-new-pack-three.mjs';
import { scanSourceForCopyAndIp } from '../scripts/engineering/check-copy-and-ip.mjs';
import { loadSemanticMaterialTable, resolveSemanticMaterial } from '../scripts/export/lib/semantic-materials.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const ASSET_REL_PATH = 'src/content/packs/fauna/hero_avatar_exemplars/fp_first_person_arms_hands.js';
const ASSET_ABS_PATH = path.join(REPO_ROOT, ASSET_REL_PATH);

const EXPECTED_BONES = [
  'root',
  'forearm.R',
  'wrist.R',
  'hand.R',
  'thumb.R',
  'fingers.R',
  'forearm.L',
  'wrist.L',
  'hand.L',
  'thumb.L',
  'fingers.L',
];

const EXPECTED_SOCKETS = [
  'weapon_grip_R',
  'bucket_handle_R',
  'staff_grip_R',
  'torch_grip_L',
  'spell_palm_L',
];

function computeBoneWorldPivot(joints, boneName) {
  let x = 0;
  let y = 0;
  let z = 0;
  let cur = joints[boneName];
  while (cur) {
    x += cur.pivotLocal.x;
    y += cur.pivotLocal.y;
    z += cur.pivotLocal.z;
    cur = cur.parentId ? joints[cur.parentId] : null;
  }
  return { x, y, z };
}

test('fp_first_person_arms_hands module is zero-Three, hygiene-clean, and strictly lazy on import', async () => {
  const source = fs.readFileSync(ASSET_ABS_PATH, 'utf8');

  // Zero `three` imports (static, dynamic, re-export, or require)
  const threeHits = detectThreeImports(source);
  assert.deepEqual(threeHits, [], 'Asset module must have zero three imports');

  // Zero spaced middle-dot or Unicode emoji
  assert.equal(/\s\u00b7|\u00b7\s/.test(source), false, 'Must not contain spaced middle-dot');
  assert.equal(
    /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u.test(source),
    false,
    'Must not contain Unicode emoji'
  );

  // Copy/IP hygiene clean
  const copyIssues = scanSourceForCopyAndIp(source, ASSET_REL_PATH);
  assert.deepEqual(copyIssues, [], 'Must pass copy and IP hygiene with zero warnings/errors');

  // No top-level build()/buildVisual()/grid() execution at import time
  const stripped = stripJsComments(source);
  assert.equal(
    /^(?:export\s+)?(?:(?:const|let|var)\s+[A-Za-z_$][\w$]*\s*=\s*)?(?:buildVisual|build|grid)\s*\(/m.test(stripped),
    false,
    'Module must not invoke build/buildVisual/grid at top level'
  );

  let meshCallsDuringImport = 0;
  const origMesh = VoxelCraftGrid.prototype.meshWithBakedAO;
  VoxelCraftGrid.prototype.meshWithBakedAO = function patchedMesh(...args) {
    meshCallsDuringImport += 1;
    return origMesh.apply(this, args);
  };
  try {
    const mod = await import('../src/content/packs/fauna/hero_avatar_exemplars/fp_first_person_arms_hands.js');
    assert.equal(meshCallsDuringImport, 0, 'Module import must be strictly lazy (zero top-level meshing)');
    assert.equal(mod.ASSET_ID, 'fp_first_person_arms_hands');
    assert.equal(mod.VOXEL_SIZE, 0.006);
    assert.equal(mod.LOD_VOXEL_SIZES.LOD0, 0.006);
    assert.equal(mod.LOD_VOXEL_SIZES.LOD1, 0.012);
    assert.equal(typeof mod.buildVisual, 'function');
    assert.equal(typeof mod.build, 'function');
    assert.equal(mod.ASSET_ENTRY.id, mod.ASSET_ID);
    assert.equal(mod.default, mod.ASSET_ENTRY);
    assert.equal(mod.ENTRIES.length, 1);
    assert.equal(mod.ASSET_ENTRY.rig.voxelSizeMeters, 0.006);
    assert.equal(mod.meta.voxelSizeMeters, 0.006);
  } finally {
    VoxelCraftGrid.prototype.meshWithBakedAO = origMesh;
  }
});

test('dual-LOD (0.006m LOD0 & 0.012m LOD1) builds all 11 bones with non-empty finite vertices and rich craft shading', async () => {
  const mod = await import('../src/content/packs/fauna/hero_avatar_exemplars/fp_first_person_arms_hands.js');

  const lod0 = mod.buildVisual({ lodLevel: 0 });
  const lod1 = mod.buildVisual({ lodLevel: 1 });

  assert.equal(lod0.lodLevel, 0);
  assert.equal(lod0.lodStep, 1);
  assert.equal(lod0.voxelSizeMeters, 0.006);
  assert.equal(lod1.lodLevel, 1);
  assert.equal(lod1.lodStep, 2);
  assert.equal(lod1.voxelSizeMeters, 0.012);

  assert.ok(lod0.stats.vertexCount > 20000, `Expected high-detail LOD0 verts (>20k), got ${lod0.stats.vertexCount}`);
  assert.ok(lod0.stats.triangleCount > 10000, `Expected high-detail LOD0 tris (>10k), got ${lod0.stats.triangleCount}`);
  assert.ok(lod1.stats.vertexCount > 3000, `Expected non-empty LOD1 verts (>3k), got ${lod1.stats.vertexCount}`);
  assert.ok(lod1.stats.vertexCount < lod0.stats.vertexCount, 'LOD1 must decimate vertex count below LOD0');

  // Verify static bounds match built LOD0 bounds accurately
  for (const axis of ['x', 'y', 'z']) {
    assert.ok(
      Math.abs(mod.bounds.min[axis] - lod0.bounds.min[axis]) < 0.001,
      `bounds.min.${axis} mismatch: static=${mod.bounds.min[axis]} built=${lod0.bounds.min[axis]}`
    );
    assert.ok(
      Math.abs(mod.bounds.max[axis] - lod0.bounds.max[axis]) < 0.001,
      `bounds.max.${axis} mismatch: static=${mod.bounds.max[axis]} built=${lod0.bounds.max[axis]}`
    );
  }

  // Verify bone hierarchy, non-empty per-bone geometry, finite floats, and rich color shading
  const distinctColors = new Set();
  for (const [label, handle] of [['LOD0', lod0], ['LOD1', lod1]]) {
    for (const boneName of EXPECTED_BONES) {
      const node = handle.joints[boneName];
      assert.ok(node, `${label} missing required bone "${boneName}"`);
      if (boneName === 'root') continue;
      assert.ok(Array.isArray(node.buffers) && node.buffers.length > 0, `${label} bone "${boneName}" must have non-empty buffers`);
      let boneVerts = 0;
      for (const buf of node.buffers) {
        assert.ok(buf.positions.length > 0 && buf.positions.length % 3 === 0);
        assert.equal(buf.normals.length, buf.positions.length);
        assert.equal(buf.colors.length, buf.positions.length);
        boneVerts += buf.positions.length / 3;
        for (let i = 0; i < buf.positions.length; i += 1) {
          assert.ok(Number.isFinite(buf.positions[i]), `${label} ${boneName} non-finite position`);
          assert.ok(Number.isFinite(buf.normals[i]), `${label} ${boneName} non-finite normal`);
          assert.ok(
            Number.isFinite(buf.colors[i]) && buf.colors[i] >= 0 && buf.colors[i] <= 1.0001,
            `${label} ${boneName} color out of range: ${buf.colors[i]}`
          );
        }
        if (label === 'LOD0') {
          for (let i = 0; i < buf.colors.length; i += 3) {
            const r = Math.round(buf.colors[i] * 255);
            const g = Math.round(buf.colors[i + 1] * 255);
            const b = Math.round(buf.colors[i + 2] * 255);
            distinctColors.add((r << 16) | (g << 8) | b);
          }
        }
      }
      assert.ok(boneVerts > 0, `${label} bone "${boneName}" must have > 0 vertices`);
    }
    assert.equal(handle.joints['forearm.R'].parentId, 'root');
    assert.equal(handle.joints['wrist.R'].parentId, 'forearm.R');
    assert.equal(handle.joints['hand.R'].parentId, 'wrist.R');
    assert.equal(handle.joints['thumb.R'].parentId, 'hand.R');
    assert.equal(handle.joints['fingers.R'].parentId, 'hand.R');
    assert.equal(handle.joints['forearm.L'].parentId, 'root');
    assert.equal(handle.joints['wrist.L'].parentId, 'forearm.L');
    assert.equal(handle.joints['hand.L'].parentId, 'wrist.L');
    assert.equal(handle.joints['thumb.L'].parentId, 'hand.L');
    assert.equal(handle.joints['fingers.L'].parentId, 'hand.L');
  }

  assert.ok(
    distinctColors.size >= 500,
    `Expected rich micro-grain paint() & AO shading (>=500 distinct colors), got ${distinctColors.size}`
  );

  lod0.dispose();
  lod1.dispose();
});

test('skin_living (ID 32, blendBase 0.90) and all vambrace/sleeve semantic materials resolve cleanly', async () => {
  const mod = await import('../src/content/packs/fauna/hero_avatar_exemplars/fp_first_person_arms_hands.js');
  const semTable = loadSemanticMaterialTable();
  const handle = mod.buildVisual({ lodLevel: 0 });

  assert.equal(mod.SEMANTIC_MATERIAL_IDS.skin_living, 32);
  assert.equal(mod.SKIN_SHADING_PROFILE.semanticKey, 'skin_living');
  assert.equal(mod.SKIN_SHADING_PROFILE.semanticId, 32);
  assert.equal(mod.SKIN_SHADING_PROFILE.blendBase, 0.90);

  const vertsByMat = new Map();
  for (const boneName of EXPECTED_BONES) {
    if (boneName === 'root') continue;
    for (const buf of handle.joints[boneName].buffers) {
      vertsByMat.set(buf.materialKey, (vertsByMat.get(buf.materialKey) || 0) + buf.positions.length / 3);
    }
  }

  // Required distinct material channels: skin_living, leather, fabric, brass, silk
  for (const requiredKey of ['skin_living', 'leather', 'fabric', 'brass', 'silk']) {
    assert.ok((vertsByMat.get(requiredKey) || 0) > 0, `Expected non-empty geometry for material "${requiredKey}"`);
  }

  // Every emitted material key must resolve in semantic_material_table.json (zero unknown_solid fallback)
  for (const matKey of vertsByMat.keys()) {
    const resolved = resolveSemanticMaterial(matKey, null, semTable);
    assert.equal(resolved.unknown, false, `Material key "${matKey}" must resolve to a canonical semantic ID`);
    if (matKey === 'skin_living') {
      assert.equal(resolved.id, 32, 'skin_living must resolve to semantic material ID 32');
    }
  }

  // Every hand/wrist/thumb/finger bone must emit skin_living
  for (const skinBone of ['wrist.R', 'hand.R', 'thumb.R', 'fingers.R', 'wrist.L', 'hand.L', 'thumb.L', 'fingers.L']) {
    const keys = handle.joints[skinBone].buffers.map((b) => b.materialKey);
    assert.ok(keys.includes('skin_living'), `Bone "${skinBone}" must carry skin_living semantic channel`);
  }

  handle.dispose();
});

test('pure-data gripSockets provide exact world-meter, local, camera-space & Euler/matrix alignment', async () => {
  const mod = await import('../src/content/packs/fauna/hero_avatar_exemplars/fp_first_person_arms_hands.js');
  const handle = mod.buildVisual({ lodLevel: 0 });

  assert.equal(mod.GRIP_SOCKET_LIST.length, EXPECTED_SOCKETS.length);

  for (const socketName of EXPECTED_SOCKETS) {
    const sock = mod.gripSockets[socketName];
    assert.ok(sock, `Missing required gripSocket "${socketName}"`);
    assert.equal(sock.socketId, socketName);
    assert.ok(sock.parentBoneId === 'hand.R' || sock.parentBoneId === 'hand.L');
    assert.equal(sock.bone, sock.parentBoneId);

    // Finite coordinates & Euler angles
    for (const axis of ['x', 'y', 'z']) {
      assert.ok(Number.isFinite(sock.position[axis]), `${socketName}.position.${axis} finite`);
      assert.ok(Number.isFinite(sock.localPosition[axis]), `${socketName}.localPosition.${axis} finite`);
      assert.ok(Number.isFinite(sock.cameraSpacePosition[axis]), `${socketName}.cameraSpacePosition.${axis} finite`);
      assert.ok(Number.isFinite(sock.rotationEuler[axis]), `${socketName}.rotationEuler.${axis} finite`);
      assert.ok(Number.isFinite(sock.rotationDeg[axis]), `${socketName}.rotationDeg.${axis} finite`);
    }
    assert.equal(sock.rotationEuler.order, 'XYZ');

    // Unit quaternion & self-consistent 16-element column-major localMatrix
    const qNorm = Math.hypot(sock.rotation.x, sock.rotation.y, sock.rotation.z, sock.rotation.w);
    assert.ok(Math.abs(qNorm - 1) < 0.002, `${socketName} quaternion must be unit length, got ${qNorm}`);
    assert.equal(sock.localMatrix.length, 16);
    assert.ok(sock.localMatrix.every(Number.isFinite));
    assert.ok(Math.abs(sock.localMatrix[12] - sock.position.x) < 0.001);
    assert.ok(Math.abs(sock.localMatrix[13] - sock.position.y) < 0.001);
    assert.ok(Math.abs(sock.localMatrix[14] - sock.position.z) < 0.001);

    // Consistency with built bone world pivot: handWorldPivot + localPosition === position
    const handWorld = computeBoneWorldPivot(handle.joints, sock.parentBoneId);
    const err = Math.hypot(
      handWorld.x + sock.localPosition.x - sock.position.x,
      handWorld.y + sock.localPosition.y - sock.position.y,
      handWorld.z + sock.localPosition.z - sock.position.z
    );
    assert.ok(err < 0.002, `${socketName} world/local pivot consistency error too large: ${err}m`);

    // Camera-space foreground framing (~25-65cm in front of 1.62m / 72 deg FOV camera)
    assert.ok(
      sock.cameraSpacePosition.z <= -0.25 && sock.cameraSpacePosition.z >= -0.65,
      `${socketName} cameraSpacePosition.z=${sock.cameraSpacePosition.z} must lie inside [-0.65, -0.25]m`
    );

    // Side & tight bounds sanity (sockets snap cleanly at the curled hand cavities)
    if (sock.side === 'R') {
      assert.ok(sock.position.x > 0, `${socketName} must sit on +X right side`);
    } else {
      assert.ok(sock.position.x < 0, `${socketName} must sit on -X left side`);
    }
    assert.ok(sock.position.x >= handle.bounds.min.x - 0.02 && sock.position.x <= handle.bounds.max.x + 0.02);
    assert.ok(sock.position.y >= handle.bounds.min.y - 0.02 && sock.position.y <= handle.bounds.max.y + 0.02);
    assert.ok(sock.position.z >= handle.bounds.min.z - 0.02 && sock.position.z <= handle.bounds.max.z + 0.02);
  }

  assert.ok(mod.gripSockets.weapon_grip_R.compatibleItems.includes('c9_wpn_dawn_giltridge_longsword'));
  assert.ok(mod.gripSockets.bucket_handle_R.compatibleItems.includes('pi_item_wooden_bucket'));

  handle.dispose();
});

test('animation clips, createInstance(), and scope disposal execute cleanly without NaN', async () => {
  const mod = await import('../src/content/packs/fauna/hero_avatar_exemplars/fp_first_person_arms_hands.js');
  let disposed = false;
  const scope = {
    disposed: false,
    onDispose(fn) {
      this._cb = fn;
      return () => {
        this._cb = null;
      };
    },
    trigger() {
      disposed = true;
      this.disposed = true;
      this._cb?.();
    },
  };

  const handle = mod.build({ lodLevel: 0, scope });
  for (const clip of [...mod.AVAILABLE_ACTIONS, 'swing', 'cast', 'pour', 'block']) {
    handle.animate(0.35, clip);
    for (const boneName of EXPECTED_BONES) {
      const r = handle.joints[boneName].rotation;
      assert.ok(Number.isFinite(r.x) && Number.isFinite(r.y) && Number.isFinite(r.z), `Finite rot on ${clip}:${boneName}`);
    }
  }

  const inst = mod.ASSET_ENTRY.createInstance();
  assert.equal(inst.id, mod.ASSET_ID);
  assert.equal(inst.voxelSize, 0.006);

  scope.trigger();
  assert.equal(disposed, true);
});
