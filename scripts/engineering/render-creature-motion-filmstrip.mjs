#!/usr/bin/env node
/**
 * @file scripts/engineering/render-creature-motion-filmstrip.mjs
 * Headless CPU Animated Multi-Frame Creature Motion QA Filmstrip Renderer &
 * Biomechanics Anomaly Analyzer.
 *
 * Evaluates ANY catalog creature through the real live showcase motion runtime
 * (`MotionStageV2` with `motion_program.v2.json` or fallback `handle.animate`),
 * captures 6 live keyframes (`idle_mid`, `walk_stride`, `run_peak`, `rest_sleep`,
 * `attack_strike`, `clade_special`), renders a crisp 2-row (`SIDE +X` + `FRONT 3/4`)
 * x 6-column filmstrip PNG locked to a fixed `y=0` metric ground plane, and emits
 * machine-readable biomechanics anomaly telemetry JSON:
 *   - kneeInversionEvents
 *   - maxHipGapM
 *   - minPawY
 *   - maxStanceFootHoverM
 *   - sleepLegFlexDeg
 *   - rigidTiltOnly
 *
 * CLI usage:
 *   node scripts/engineering/render-creature-motion-filmstrip.mjs \
 *     --entry c5_pet_courtyard_yellow_hound \
 *     --out /path/to/filmstrip.png \
 *     [--json-out /path/to/metrics.json] [--json] \
 *     [--mode live|v2|legacy] [--size 256] [--lod 1] [--ssaa 2] [--label "BEFORE"]
 */

import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';
import { Matrix4, Vector3 } from 'three';

import { ensureHeadlessThreeRuntime, loadEnabledCatalogMap } from './check-motion-quality.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const DEFAULT_PROGRAM_V2_PATH = path.join(REPO_ROOT, 'public/data/motion_library/motion_program.v2.json');
const TORSO_BONE = /^(pelvis|torso|chest|abdomen|body)/;
const UPPER_LEG_BONE = /^leg_(?:F|B)?[LR]_upper/;

const RAD2DEG = 180 / Math.PI;
const STEP_HZ = 60;
const STEP_DT = 1 / STEP_HZ;

const SPECIAL_ACTION_PRIORITY = [
  'play_bow',
  'preen',
  'graze',
  'prowl',
  'rooster_crow',
  'fly_flap',
  'pack_howl',
  'howl',
  'bipedal_stand_roar',
  'roar',
  'hiss_arch_back',
  'antler_display',
  'hoof_paw_ground',
  'snout_root_soil',
  'paw_lick_groom',
  'web_weave',
  'throat_sac_croak',
  'sun_bask',
  'tail_swish',
  'eat',
  'sniff',
  'sit',
  'crouch',
  'swim',
  'attack_pounce',
  'attack_charge',
  'stagger',
  'death',
];

let cachedCatalog = null;
let cachedProgramV2 = null;
let cachedRuntimeMods = null;

function patchExtraThreeMethods(THREE) {
  const V3 = THREE?.Vector3?.prototype;
  if (V3) {
    if (typeof V3.clampLength !== 'function') {
      V3.clampLength = function clampLength(min, max) {
        const len = this.length();
        const clamped = Math.max(min, Math.min(max, len));
        if (len > 1e-12) this.multiplyScalar(clamped / len);
        return this;
      };
    }
    if (typeof V3.divideScalar !== 'function') {
      V3.divideScalar = function divideScalar(s) {
        return this.multiplyScalar(s ? 1 / s : 0);
      };
    }
  }
  const O3 = THREE?.Object3D?.prototype;
  if (O3) {
    if (typeof O3.worldToLocal !== 'function') {
      O3.worldToLocal = function worldToLocal(v) {
        this.updateWorldMatrix(true, false);
        const inv = this.matrixWorld.clone().invert();
        return v.applyMatrix4(inv);
      };
    }
    if (typeof O3.localToWorld !== 'function') {
      O3.localToWorld = function localToWorld(v) {
        this.updateWorldMatrix(true, false);
        return v.applyMatrix4(this.matrixWorld);
      };
    }
    if (typeof O3.getWorldQuaternion !== 'function') {
      O3.getWorldQuaternion = function getWorldQuaternion(target = new THREE.Quaternion()) {
        this.updateWorldMatrix(true, false);
        const p = new THREE.Vector3(), s = new THREE.Vector3();
        this.matrixWorld.decompose(p, target, s);
        return target;
      };
    }
  }
}

async function getSharedDeps() {
  const { three } = await ensureHeadlessThreeRuntime();
  patchExtraThreeMethods(three);
  if (!cachedCatalog) {
    cachedCatalog = await loadEnabledCatalogMap();
  }
  if (!cachedProgramV2 && fs.existsSync(DEFAULT_PROGRAM_V2_PATH)) {
    cachedProgramV2 = JSON.parse(fs.readFileSync(DEFAULT_PROGRAM_V2_PATH, 'utf8'));
  }
  if (!cachedRuntimeMods) {
    const [stageMod, timingMod, extMod, softIkMod] = await Promise.all([
      import('../../src/dev/showcase/MotionStageV2.js'),
      import('../../src/dev/MotionPreview.js'),
      import('../../src/dev/showcase/Turn24ShowcaseExtensions.js'),
      import('../../src/dev/showcase/ShowcaseSoftIk.js'),
    ]);
    cachedRuntimeMods = {
      THREE: three,
      MotionStageV2: stageMod.MotionStageV2,
      PRESENTATION_MODES: stageMod.PRESENTATION_MODES,
      previewTiming: timingMod.previewTiming,
      ShowcaseAnatomicalStabilizer: extMod.ShowcaseAnatomicalStabilizer,
      ShowcaseSoftIkRig: softIkMod.ShowcaseSoftIkRig,
    };
  }
  return {
    catalog: cachedCatalog,
    programV2: cachedProgramV2,
    ...cachedRuntimeMods,
  };
}

function hydrateThreeSceneGroup(rawRoot, THREE) {
  if (rawRoot && typeof rawRoot.updateMatrixWorld === 'function' && typeof rawRoot.traverse === 'function') {
    return { rootGroup: rawRoot, syncPose: () => {} };
  }
  const bindings = [];
  const convert = (raw) => {
    const grp = new THREE.Group();
    grp.name = raw?.name || '';
    grp.visible = raw?.visible !== false;
    if (raw?.position) grp.position.set(raw.position.x || 0, raw.position.y || 0, raw.position.z || 0);
    if (raw?.rotation) grp.rotation.set(raw.rotation.x || 0, raw.rotation.y || 0, raw.rotation.z || 0, raw.rotation.order || 'XYZ');
    if (raw?.scale) grp.scale.set(raw.scale.x ?? 1, raw.scale.y ?? 1, raw.scale.z ?? 1);
    if (Array.isArray(raw?.buffers)) grp.buffers = raw.buffers;
    if (raw?.geometry) grp.geometry = raw.geometry;
    if (raw?.material) grp.material = raw.material;
    if (raw?.userData && typeof raw.userData === 'object') grp.userData = { ...raw.userData };
    bindings.push({ raw, grp });
    if (Array.isArray(raw?.children)) {
      for (const child of raw.children) {
        if (child && typeof child === 'object') grp.add(convert(child));
      }
    }
    return grp;
  };
  const rootGroup = convert(rawRoot);
  rootGroup.updateMatrixWorld(true);
  const syncPose = () => {
    for (let i = 0; i < bindings.length; i += 1) {
      const { raw, grp } = bindings[i];
      if (raw?.position) grp.position.set(raw.position.x || 0, raw.position.y || 0, raw.position.z || 0);
      if (raw?.rotation) grp.rotation.set(raw.rotation.x || 0, raw.rotation.y || 0, raw.rotation.z || 0, raw.rotation.order || 'XYZ');
      if (raw?.scale) grp.scale.set(raw.scale.x ?? 1, raw.scale.y ?? 1, raw.scale.z ?? 1);
    }
  };
  return { rootGroup, syncPose };
}

// ============================================================================
// 1. Compact Matrix & Geometry Math (Column-Major Float64)
// ============================================================================

function mat4Identity() {
  return new Float64Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
}

function mat4Multiply(a, b) {
  const out = new Float64Array(16);
  for (let col = 0; col < 4; col += 1) {
    const c4 = col * 4;
    const b0 = b[c4], b1 = b[c4 + 1], b2 = b[c4 + 2], b3 = b[c4 + 3];
    out[c4]     = a[0] * b0 + a[4] * b1 + a[8]  * b2 + a[12] * b3;
    out[c4 + 1] = a[1] * b0 + a[5] * b1 + a[9]  * b2 + a[13] * b3;
    out[c4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[c4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return out;
}

function quatFromEuler(rx, ry, rz, order = 'XYZ') {
  const c1 = Math.cos(rx * 0.5), s1 = Math.sin(rx * 0.5);
  const c2 = Math.cos(ry * 0.5), s2 = Math.sin(ry * 0.5);
  const c3 = Math.cos(rz * 0.5), s3 = Math.sin(rz * 0.5);
  if (order === 'YXZ') {
    return [
      s1 * c2 * c3 + c1 * s2 * s3,
      c1 * s2 * c3 - s1 * c2 * s3,
      c1 * c2 * s3 - s1 * s2 * c3,
      c1 * c2 * c3 + s1 * s2 * s3,
    ];
  }
  return [
    s1 * c2 * c3 + c1 * s2 * s3,
    c1 * s2 * c3 - s1 * c2 * s3,
    c1 * c2 * s3 + s1 * s2 * c3,
    c1 * c2 * c3 - s1 * s2 * s3,
  ];
}

function mat4Compose(px, py, pz, qx, qy, qz, qw, sx, sy, sz) {
  const x2 = qx + qx, y2 = qy + qy, z2 = qz + qz;
  const xx = qx * x2, xy = qx * y2, xz = qx * z2;
  const yy = qy * y2, yz = qy * z2, zz = qz * z2;
  const wx = qw * x2, wy = qw * y2, wz = qw * z2;
  const m = new Float64Array(16);
  m[0] = (1 - (yy + zz)) * sx;
  m[1] = (xy + wz) * sx;
  m[2] = (xz - wy) * sx;
  m[3] = 0;
  m[4] = (xy - wz) * sy;
  m[5] = (1 - (xx + zz)) * sy;
  m[6] = (yz + wx) * sy;
  m[7] = 0;
  m[8] = (xz + wy) * sz;
  m[9] = (yz - wx) * sz;
  m[10] = (1 - (xx + yy)) * sz;
  m[11] = 0;
  m[12] = px;
  m[13] = py;
  m[14] = pz;
  m[15] = 1;
  return m;
}

function extractLocalMatrix(node) {
  if (!node || typeof node !== 'object') return mat4Identity();
  const px = Number(node.position?.x ?? 0);
  const py = Number(node.position?.y ?? 0);
  const pz = Number(node.position?.z ?? 0);
  const sx = Number(node.scale?.x ?? 1);
  const sy = Number(node.scale?.y ?? 1);
  const sz = Number(node.scale?.z ?? 1);
  let qx = 0, qy = 0, qz = 0, qw = 1;
  const r = node.rotation;
  const q = node.quaternion;
  const hasRot = r && (Math.abs(r.x || 0) > 1e-9 || Math.abs(r.y || 0) > 1e-9 || Math.abs(r.z || 0) > 1e-9);
  if (hasRot) {
    [qx, qy, qz, qw] = quatFromEuler(Number(r.x || 0), Number(r.y || 0), Number(r.z || 0), r.order || 'XYZ');
  } else if (q && (Math.abs(q.x || 0) > 1e-9 || Math.abs(q.y || 0) > 1e-9 || Math.abs(q.z || 0) > 1e-9)) {
    qx = Number(q.x || 0); qy = Number(q.y || 0); qz = Number(q.z || 0); qw = Number(q.w ?? 1);
  }
  return mat4Compose(px, py, pz, qx, qy, qz, qw, sx, sy, sz);
}

function transformPoint(m, x, y, z) {
  return [
    m[0] * x + m[4] * y + m[8]  * z + m[12],
    m[1] * x + m[5] * y + m[9]  * z + m[13],
    m[2] * x + m[6] * y + m[10] * z + m[14],
  ];
}

function transformNormal(m, x, y, z) {
  const nx = m[0] * x + m[4] * y + m[8]  * z;
  const ny = m[1] * x + m[5] * y + m[9]  * z;
  const nz = m[2] * x + m[6] * y + m[10] * z;
  const l = Math.hypot(nx, ny, nz) || 1;
  return [nx / l, ny / l, nz / l];
}

function createEmptyBounds() {
  return { minX: Infinity, minY: Infinity, minZ: Infinity, maxX: -Infinity, maxY: -Infinity, maxZ: -Infinity };
}

function expandBounds(b, x, y, z) {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return;
  if (x < b.minX) b.minX = x;
  if (x > b.maxX) b.maxX = x;
  if (y < b.minY) b.minY = y;
  if (y > b.maxY) b.maxY = y;
  if (z < b.minZ) b.minZ = z;
  if (z > b.maxZ) b.maxZ = z;
}

function mergeBounds(a, b) {
  if (!b || !Number.isFinite(b.minX)) return a;
  expandBounds(a, b.minX, b.minY, b.minZ);
  expandBounds(a, b.maxX, b.maxY, b.maxZ);
  return a;
}

function isBoundsValid(b) {
  return Boolean(b && Number.isFinite(b.minX) && b.maxX >= b.minX);
}

function parseColorRgb01(val, fallback = [0.78, 0.78, 0.80]) {
  if (val == null) return fallback;
  if (typeof val === 'number' && Number.isFinite(val)) {
    const h = val >>> 0;
    return [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
  }
  if (typeof val === 'object' && Number.isFinite(val.r) && Number.isFinite(val.g) && Number.isFinite(val.b)) {
    const s = (val.r > 1.01 || val.g > 1.01 || val.b > 1.01) ? (1 / 255) : 1;
    return [val.r * s, val.g * s, val.b * s];
  }
  return fallback;
}

// ============================================================================
// 2. Scene Snapshot Extractor (World-Space Triangles + Per-Bone Vertices)
// ============================================================================

function snapshotSceneState(rootNode) {
  const posList = [];
  const nrmList = [];
  const colList = [];
  const idxList = [];
  const boneBounds = new Map();
  const boneWorldPivot = new Map();
  const boneWorldMat = new Map();
  const boneProximalPts = new Map(); // sample points for torso/thigh hip-gap forensics
  const boneSocketMeshes = new Map();
  const bounds = createEmptyBounds();

  let vertCount = 0;

  const visit = (node, parentMat, ownerBone, depth) => {
    if (!node || typeof node !== 'object' || depth > 64 || node.visible === false) return;
    const worldMat = mat4Multiply(parentMat, extractLocalMatrix(node));
    const name = typeof node.name === 'string' && node.name.trim() ? node.name.trim() : null;
    const isBoneNode = Boolean(
      name && (
        /^(pelvis|torso|chest|abdomen|body|spine|neck|head|jaw|tail|leg_|foot_|paw_|hoof_|arm_|hand_|wing_|fin_|ear_|horn_|antler_)/.test(name) ||
        node.isGroup ||
        node.isBone
      )
    );
    const activeBone = isBoneNode ? name : ownerBone;
    if (name && !boneWorldPivot.has(name)) {
      boneWorldPivot.set(name, [worldMat[12], worldMat[13], worldMat[14]]);
      boneWorldMat.set(name, worldMat);
    }
    const socketParts = activeBone && (TORSO_BONE.test(activeBone) || UPPER_LEG_BONE.test(activeBone)) ? [] : null;

    const pushGeometry = (posArr, nrmArr, colArr, idxArr, matColor, vertexColors, doubleSided) => {
      socketParts?.push({ positions: posArr, indices: idxArr });
      if (!posArr || posArr.length < 9) return;
      const nVerts = Math.floor(posArr.length / 3);
      const baseV = vertCount;
      let bb = null;
      if (activeBone) {
        bb = boneBounds.get(activeBone);
        if (!bb) {
          bb = createEmptyBounds();
          boneBounds.set(activeBone, bb);
        }
      }
      const trackSamples = activeBone && /^(pelvis|torso|chest|abdomen|body|leg_.*_upper|foot_|paw_|hoof_)/.test(activeBone);
      let sampleList = null;
      if (trackSamples) {
        sampleList = boneProximalPts.get(activeBone);
        if (!sampleList) {
          sampleList = [];
          boneProximalPts.set(activeBone, sampleList);
        }
      }
      const stride = nVerts > 240 ? Math.max(1, Math.floor(nVerts / 180)) : 1;

      const mc = parseColorRgb01(matColor, [0.76, 0.76, 0.78]);
      const useVCol = Boolean(colArr && colArr.length >= nVerts * 3 && vertexColors !== false);
      const colScale = useVCol && (colArr[0] > 1.01 || colArr[1] > 1.01 || colArr[2] > 1.01) ? (1 / 255) : 1;

      for (let i = 0; i < nVerts; i += 1) {
        const i3 = i * 3;
        const wp = transformPoint(worldMat, posArr[i3], posArr[i3 + 1], posArr[i3 + 2]);
        posList.push(wp[0], wp[1], wp[2]);
        expandBounds(bounds, wp[0], wp[1], wp[2]);
        if (bb) expandBounds(bb, wp[0], wp[1], wp[2]);
        if (sampleList && (i % stride === 0)) {
          sampleList.push(wp[0], wp[1], wp[2]);
        }
        if (nrmArr && nrmArr.length >= i3 + 3) {
          const wn = transformNormal(worldMat, nrmArr[i3], nrmArr[i3 + 1], nrmArr[i3 + 2]);
          nrmList.push(wn[0], wn[1], wn[2]);
        } else {
          nrmList.push(0, 1, 0);
        }
        if (useVCol) {
          colList.push(
            Math.max(0, Math.min(1, colArr[i3] * colScale)),
            Math.max(0, Math.min(1, colArr[i3 + 1] * colScale)),
            Math.max(0, Math.min(1, colArr[i3 + 2] * colScale))
          );
        } else {
          colList.push(mc[0], mc[1], mc[2]);
        }
      }

      if (idxArr && idxArr.length >= 3) {
        for (let t = 0; t + 2 < idxArr.length; t += 3) {
          const a = baseV + idxArr[t];
          const b = baseV + idxArr[t + 1];
          const c = baseV + idxArr[t + 2];
          idxList.push(a, b, c);
          if (doubleSided) idxList.push(a, c, b);
        }
      } else {
        for (let t = 0; t + 2 < nVerts; t += 3) {
          idxList.push(baseV + t, baseV + t + 1, baseV + t + 2);
          if (doubleSided) idxList.push(baseV + t, baseV + t + 2, baseV + t + 1);
        }
      }
      vertCount += nVerts;
    };

    if (Array.isArray(node.buffers)) {
      for (const buf of node.buffers) {
        if (!buf?.positions) {
          socketParts?.push(null);
          continue;
        }
        pushGeometry(buf.positions, buf.normals, buf.colors, buf.indices, buf.material?.color, Boolean(buf.colors), buf.material?.side === 2);
      }
    }
    const geom = node.geometry;
    if (geom?.attributes?.position) {
      const posArr = geom.attributes.position.array || geom.attributes.position.data?.array;
      const nrmArr = geom.attributes.normal?.array || geom.attributes.normal?.data?.array || null;
      const colArr = geom.attributes.color?.array || geom.attributes.color?.data?.array || null;
      const idxArr = geom.index?.array || geom.index?.data?.array || null;
      const mat = Array.isArray(node.material) ? node.material[0] : node.material;
      pushGeometry(posArr, nrmArr, colArr, idxArr, mat?.color, mat?.vertexColors, mat?.side === 2);
    }
    if (socketParts?.length) {
      if (!boneSocketMeshes.has(activeBone)) boneSocketMeshes.set(activeBone, []);
      boneSocketMeshes.get(activeBone).push({ parts: socketParts, worldMat });
    }

    if (Array.isArray(node.children)) {
      for (const child of node.children) {
        visit(child, worldMat, activeBone, depth + 1);
      }
    }
  };

  visit(rootNode, mat4Identity(), null, 0);

  return {
    mesh: {
      vertexCount: vertCount,
      pos: Float32Array.from(posList),
      nrm: Float32Array.from(nrmList),
      col: Float32Array.from(colList),
      idx: Uint32Array.from(idxList),
      bounds,
    },
    boneBounds,
    boneWorldPivot,
    boneWorldMat,
    boneProximalPts,
    boneSocketMeshes,
  };
}

// ============================================================================
// 3. Biomechanics Forensics & Anomaly Analysis
// ============================================================================

function round2(v) {
  return Number.isFinite(v) ? Math.round(v * 100) / 100 : 0;
}
function round3(v) {
  return Number.isFinite(v) ? Math.round(v * 1000) / 1000 : 0;
}
function round4(v) {
  return Number.isFinite(v) ? Math.round(v * 10000) / 10000 : 0;
}

function collectRigJoints(rootGroup, handle) {
  const byName = new Map();
  if (rootGroup && typeof rootGroup.traverse === 'function') {
    rootGroup.traverse((obj) => {
      if (obj?.name && obj.rotation && !byName.has(obj.name)) {
        byName.set(obj.name, obj);
      }
    });
  }
  const joints = handle?.joints;
  if (joints && typeof joints === 'object') {
    for (const [k, rec] of Object.entries(joints)) {
      if (rec && rec.rotation && !byName.has(k)) byName.set(k, rec);
    }
  }
  return byName;
}

function expectedLowerLegSign(boneName, topology, archetype) {
  if (/^leg_F[LR]_lower/.test(boneName)) return 1;
  if (/^leg_B[LR]_lower/.test(boneName)) return -1;
  if (topology === 'avian' || archetype === 'avian' || archetype === 'avian_winged') return -1;
  if (/^leg_[LR]_lower/.test(boneName)) {
    if (topology === 'humanoid' || archetype === 'biped') return 1;
    return 1;
  }
  return null;
}

function measurePointCloudMinDist(ptsA, ptsB) {
  if (!ptsA || !ptsB || ptsA.length < 3 || ptsB.length < 3) return null;
  let minD2 = Infinity;
  for (let i = 0; i < ptsA.length; i += 3) {
    const ax = ptsA[i], ay = ptsA[i + 1], az = ptsA[i + 2];
    for (let j = 0; j < ptsB.length; j += 3) {
      const dx = ax - ptsB[j];
      const dy = ay - ptsB[j + 1];
      const dz = az - ptsB[j + 2];
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < minD2) minD2 = d2;
    }
  }
  return Number.isFinite(minD2) ? Math.sqrt(minD2) : null;
}

function buildProximalSample(pts, pivotPos, topFraction = 0.35) {
  if (!pts || pts.length < 3) return [];
  let minY = Infinity, maxY = -Infinity;
  for (let i = 1; i < pts.length; i += 3) {
    if (pts[i] < minY) minY = pts[i];
    if (pts[i] > maxY) maxY = pts[i];
  }
  const cutY = maxY - Math.max(0.02, (maxY - minY) * topFraction);
  const out = [];
  for (let i = 0; i < pts.length; i += 3) {
    if (pts[i + 1] >= cutY) {
      out.push(pts[i], pts[i + 1], pts[i + 2]);
    }
  }
  if (out.length < 3 && pivotPos) {
    out.push(pivotPos[0], pivotPos[1], pivotPos[2]);
  }
  return out;
}

function balanceMeshEdge(boundary, a, b) {
  const aKey = a.toArray().join(',');
  const bKey = b.toArray().join(',');
  const changedAxes = Number(a.x !== b.x) + Number(a.y !== b.y) + Number(a.z !== b.z);
  if (changedAxes === 1) {
    // Voxel greedy meshing leaves collinear T-junctions. Sum the endpoints
    // on each axis so a long seam cancels its subdivisions.
    const axis = a.x !== b.x ? 'x' : a.y !== b.y ? 'y' : 'z';
    const start = `${axis}:${aKey}`;
    const end = `${axis}:${bKey}`;
    boundary.set(start, (boundary.get(start) ?? 0) + 1);
    boundary.set(end, (boundary.get(end) ?? 0) - 1);
  } else {
    const forward = aKey < bKey;
    const key = forward ? `${aKey}:${bKey}` : `${bKey}:${aKey}`;
    boundary.set(key, (boundary.get(key) ?? 0) + (forward ? 1 : -1));
  }
}

function closedMeshContains(mesh, worldPoint) {
  if (mesh?.worldMat?.length !== 16 || !Array.isArray(mesh.parts)) return false;
  const matrix = new Matrix4().fromArray(mesh.worldMat);
  const determinant = matrix.determinant();
  if (!Number.isFinite(determinant) || determinant === 0) return false;
  const point = new Vector3().fromArray(worldPoint).applyMatrix4(matrix.invert());
  const a = new Vector3(), b = new Vector3(), c = new Vector3();
  const ab = new Vector3(), ac = new Vector3(), cross = new Vector3();
  const boundary = new Map();
  let solidAngle = 0;

  for (const part of mesh.parts) {
    const { positions, indices } = part ?? {};
    const vertices = (positions?.length ?? 0) / 3;
    const indexCount = indices?.length ?? vertices;
    if (vertices < 3 || !Number.isInteger(vertices) || indexCount < 3 || indexCount % 3 !== 0) return false;
    for (let i = 0; i < indexCount; i += 3) {
      const ia = indices == null ? i : indices[i];
      const ib = indices == null ? i + 1 : indices[i + 1];
      const ic = indices == null ? i + 2 : indices[i + 2];
      if (![ia, ib, ic].every(index => Number.isInteger(index) && index >= 0 && index < vertices)) return false;
      a.fromArray(positions, ia * 3);
      b.fromArray(positions, ib * 3);
      c.fromArray(positions, ic * 3);
      const areaSq = cross.crossVectors(ab.subVectors(b, a), ac.subVectors(c, a)).lengthSq();
      if (!Number.isFinite(areaSq) || areaSq === 0) return false;
      balanceMeshEdge(boundary, a, b);
      balanceMeshEdge(boundary, b, c);
      balanceMeshEdge(boundary, c, a);

      a.sub(point); b.sub(point); c.sub(point);
      const la = a.length(), lb = b.length(), lc = c.length();
      if (la === 0 || lb === 0 || lc === 0) return false;
      const numerator = a.dot(cross.crossVectors(b, c));
      const denominator = la * lb * lc + a.dot(b) * lc + b.dot(c) * la + c.dot(a) * lb;
      solidAngle += 2 * Math.atan2(numerator, denominator);
    }
  }

  // An interior point covers a full sphere. Open pieces and cavities cannot
  // establish overlap even when their bounding boxes enclose the joint.
  return Math.abs(Math.abs(solidAngle) - 4 * Math.PI) < 1e-6
    && [...boundary.values()].every(count => count === 0);
}

export function hasHipPivotOverlap(pivot, torsoMeshes, legMeshes) {
  return Boolean(pivot?.length === 3 && pivot.every(Number.isFinite)
    && legMeshes?.some(mesh => closedMeshContains(mesh, pivot))
    && torsoMeshes?.some(mesh => closedMeshContains(mesh, pivot)));
}

function measureHipGapForSnapshot(snap, bindBaseline) {
  // Collect torso/pelvis sample cloud
  const torsoPts = [];
  const torsoBounds = createEmptyBounds();
  const torsoMeshes = [];
  for (const [bName, pts] of snap.boneProximalPts.entries()) {
    if (TORSO_BONE.test(bName)) {
      for (let i = 0; i < pts.length; i += 1) torsoPts.push(pts[i]);
      const bb = snap.boneBounds.get(bName);
      if (bb) mergeBounds(torsoBounds, bb);
      torsoMeshes.push(...(snap.boneSocketMeshes.get(bName) ?? []));
    }
  }
  if (torsoPts.length < 3) return { maxGapM: 0, worstBone: null };

  let maxGap = 0;
  let worstBone = null;

  for (const [bName, pts] of snap.boneProximalPts.entries()) {
    if (!UPPER_LEG_BONE.test(bName)) continue;
    const pivot = snap.boneWorldPivot.get(bName) || null;
    const prox = buildProximalSample(pts, pivot, 0.32);
    const dist = measurePointCloudMinDist(prox, torsoPts);
    if (dist == null) continue;

    // Also measure proximal top-cap displacement out of torso AABB (catches hip-socket rotation tear)
    let topMaxY = -Infinity, topCenterX = 0, topCenterY = 0, topCenterZ = 0, cnt = 0;
    for (let i = 0; i < prox.length; i += 3) {
      if (prox[i + 1] > topMaxY) topMaxY = prox[i + 1];
      topCenterX += prox[i];
      topCenterY += prox[i + 1];
      topCenterZ += prox[i + 2];
      cnt += 1;
    }
    let aabbGap = 0;
    if (cnt > 0 && isBoundsValid(torsoBounds)) {
      topCenterX /= cnt;
      topCenterY /= cnt;
      topCenterZ /= cnt;
      const dx = Math.max(0, torsoBounds.minX - topCenterX, topCenterX - torsoBounds.maxX);
      const dy = Math.max(0, torsoBounds.minY - topCenterY, topCenterY - torsoBounds.maxY);
      const dz = Math.max(0, torsoBounds.minZ - topCenterZ, topCenterZ - torsoBounds.maxZ);
      aabbGap = Math.hypot(dx, dy, dz);
    }

    const baseDist = bindBaseline?.get(bName)?.dist ?? 0;
    const baseAabb = bindBaseline?.get(bName)?.aabb ?? 0;
    const deltaDist = Math.max(0, dist - Math.max(baseDist, 0.012));
    const deltaAabb = Math.max(0, aabbGap - Math.max(baseAabb, 0.012));
    // Measure actual air gap: surface separation OR proximal socket tear beyond bind overlap
    const gap = Math.max(deltaDist, deltaAabb);
    // Sparse vertices shift when cap topology changes. A pivot inside both
    // closed meshes proves that the rendered socket has no air gap.
    if (gap > maxGap && !hasHipPivotOverlap(pivot, torsoMeshes, snap.boneSocketMeshes.get(bName))) {
      maxGap = gap;
      worstBone = bName;
    }
  }
  return { maxGapM: maxGap, worstBone };
}

function captureBindHipBaseline(bindSnap) {
  const baseline = new Map();
  const torsoPts = [];
  const torsoBounds = createEmptyBounds();
  for (const [bName, pts] of bindSnap.boneProximalPts.entries()) {
    if (TORSO_BONE.test(bName)) {
      for (let i = 0; i < pts.length; i += 1) torsoPts.push(pts[i]);
      const bb = bindSnap.boneBounds.get(bName);
      if (bb) mergeBounds(torsoBounds, bb);
    }
  }
  if (torsoPts.length < 3) return baseline;
  for (const [bName, pts] of bindSnap.boneProximalPts.entries()) {
    if (!UPPER_LEG_BONE.test(bName)) continue;
    const pivot = bindSnap.boneWorldPivot.get(bName) || null;
    const prox = buildProximalSample(pts, pivot, 0.32);
    const dist = measurePointCloudMinDist(prox, torsoPts) ?? 0;
    let cx = 0, cy = 0, cz = 0, cnt = 0;
    for (let i = 0; i < prox.length; i += 3) {
      cx += prox[i]; cy += prox[i + 1]; cz += prox[i + 2]; cnt += 1;
    }
    let aabb = 0;
    if (cnt > 0 && isBoundsValid(torsoBounds)) {
      cx /= cnt; cy /= cnt; cz /= cnt;
      const dx = Math.max(0, torsoBounds.minX - cx, cx - torsoBounds.maxX);
      const dy = Math.max(0, torsoBounds.minY - cy, cy - torsoBounds.maxY);
      const dz = Math.max(0, torsoBounds.minZ - cz, cz - torsoBounds.maxZ);
      aabb = Math.hypot(dx, dy, dz);
    }
    baseline.set(bName, { dist, aabb });
  }
  return baseline;
}

function measurePawHeights(snap) {
  const pawMins = [];
  for (const [bName, bb] of snap.boneBounds.entries()) {
    if (!isBoundsValid(bb)) continue;
    if (/(?:^|_)(?:foot|paw|hoof|pad|claw|talon)(?:_|$)/i.test(bName) || /^leg_(?:F|B)?[LR]_lower/.test(bName)) {
      pawMins.push({ bone: bName, minY: bb.minY });
    }
  }
  if (pawMins.length === 0 && isBoundsValid(snap.mesh.bounds)) {
    return { lowestPawY: snap.mesh.bounds.minY, highestPawY: snap.mesh.bounds.minY, paws: [] };
  }
  let lowest = Infinity;
  let highest = -Infinity;
  for (const p of pawMins) {
    if (p.minY < lowest) lowest = p.minY;
    if (p.minY > highest) highest = p.minY;
  }
  return { lowestPawY: lowest, highestPawY: highest, paws: pawMins };
}

function inspectGeometricLimbKnees(snap, clipName, timeS, topology, archetype) {
  const events = [];
  const chains = [
    { prefix: 'FL', upper: 'leg_FL_upper', lower: 'leg_FL_lower', foot: 'foot_FL', isFront: true },
    { prefix: 'FR', upper: 'leg_FR_upper', lower: 'leg_FR_lower', foot: 'foot_FR', isFront: true },
    { prefix: 'BL', upper: 'leg_BL_upper', lower: 'leg_BL_lower', foot: 'foot_BL', isFront: false },
    { prefix: 'BR', upper: 'leg_BR_upper', lower: 'leg_BR_lower', foot: 'foot_BR', isFront: false },
    { prefix: 'L',  upper: 'leg_L_upper',  lower: 'leg_L_lower',  foot: 'foot_L',  isFront: false },
    { prefix: 'R',  upper: 'leg_R_upper',  lower: 'leg_R_lower',  foot: 'foot_R',  isFront: false },
  ];

  const isQuad = snap.boneWorldPivot.has('leg_FL_upper') && snap.boneWorldPivot.has('leg_BL_upper');
  const isStanceClip = clipName === 'idle' || clipName === 'walk' || clipName === 'run';

  for (const c of chains) {
    const hip = snap.boneWorldPivot.get(c.upper);
    const knee = snap.boneWorldPivot.get(c.lower);
    let foot = snap.boneWorldPivot.get(c.foot);
    if (!hip || !knee) continue;
    if (!foot) {
      const lb = snap.boneBounds.get(c.lower);
      if (lb && isBoundsValid(lb)) {
        foot = [(lb.minX + lb.maxX) * 0.5, lb.minY, (lb.minZ + lb.maxZ) * 0.5];
      } else {
        continue;
      }
    }

    // Upper vector (hip -> knee) and lower vector (knee -> foot) in YZ sagittal plane (+Z = forward, +Y = up)
    const uy = knee[1] - hip[1];
    const uz = knee[2] - hip[2];
    const ly = foot[1] - knee[1];
    const lz = foot[2] - knee[2];
    const uLen = Math.hypot(uy, uz);
    const lLen = Math.hypot(ly, lz);
    if (uLen < 1e-4 || lLen < 1e-4) continue;

    // Signed cross product in YZ plane: uz*ly - uy*lz
    // For downward vectors (uy < 0, ly < 0):
    //   If knee pokes FORWARD (+Z) relative to hip->foot chord -> knee forms '<' (facing left +Z):
    //   uz > 0, lz < 0 -> uz*ly - uy*lz < 0 (when uy<0, ly<0). Wait: compute chord signed offset directly!
    // Line from hip to foot at knee's Y fraction:
    const dyTotal = foot[1] - hip[1];
    const frac = Math.abs(dyTotal) > 1e-4 ? Math.max(0, Math.min(1, (knee[1] - hip[1]) / dyTotal)) : 0.5;
    const chordZAtKnee = hip[2] + (foot[2] - hip[2]) * frac;
    const kneeForwardOfChordM = knee[2] - chordZAtKnee; // > 0 means apex points FORWARD (+Z, '<' in +X side view)
    const dot = (uy * ly + uz * lz) / (uLen * lLen);
    const bendAngleDeg = Math.acos(Math.max(-1, Math.min(1, dot))) * RAD2DEG;
    const signedGeomDeg = kneeForwardOfChordM >= 0 ? bendAngleDeg : -bendAngleDeg;
    const totalLen = uLen + lLen;

    // Quadruped front-leg severe forward-jutting '<' knee check (the exact bug in user's dog screenshot!)
    if (isQuad && c.isFront && isStanceClip && clipName !== 'sleep') {
      const footBb = snap.boneBounds.get(c.foot) || snap.boneBounds.get(c.lower);
      const footMinY = footBb && isBoundsValid(footBb) ? footBb.minY : foot[1];
      const isNearGround = footMinY < totalLen * 0.12;
      // During stance (foot near ground) or extreme forward jackknife (>55 deg with knee protruding >22% legLen forward of hip)
      if ((isNearGround && signedGeomDeg > 28 && kneeForwardOfChordM > totalLen * 0.11) ||
          (signedGeomDeg > 58 && (knee[2] - hip[2]) > totalLen * 0.16)) {
        events.push({
          clip: clipName,
          timeS: round3(timeS),
          bone: c.lower,
          angleDeg: round2(signedGeomDeg),
          expectedSign: 1,
          kneeForwardOfChordM: round4(kneeForwardOfChordM),
          reason: 'front_knee_forward_hyperflex',
        });
      }
    }
    // Avian intertarsal joint (2-legged avians only!) must NEVER point forward ('<') during stance/walk
    if (!isQuad && (topology === 'avian' || archetype === 'avian' || archetype === 'avian_winged') && isStanceClip) {
      if (signedGeomDeg > 12 && kneeForwardOfChordM > totalLen * 0.06) {
        events.push({
          clip: clipName,
          timeS: round3(timeS),
          bone: c.lower,
          angleDeg: round2(signedGeomDeg),
          expectedSign: -1,
          kneeForwardOfChordM: round4(kneeForwardOfChordM),
          reason: 'avian_knee_forward_inversion',
        });
      }
    }
  }
  return events;
}

// ============================================================================
// 4. Live Animation Driver (Mirrors assetViewerApp.js Routing Exactly)
// ============================================================================

function createLiveDriver(entry, handle, rootGroup, syncPose, deps, mode) {
  const { MotionStageV2, PRESENTATION_MODES, previewTiming, ShowcaseAnatomicalStabilizer, ShowcaseSoftIkRig, programV2 } = deps;
  const subject = { entry, handle };

  let stageV2 = null;
  let stabilizer = null;
  let softIkRig = null;

  if (mode !== 'legacy' && programV2) {
    stabilizer = new ShowcaseAnatomicalStabilizer(rootGroup, subject);
    softIkRig = new ShowcaseSoftIkRig(rootGroup, subject);
    stageV2 = new MotionStageV2({
      program: programV2,
      rootGroup,
      handle,
      subject,
      presentationMode: PRESENTATION_MODES.IN_PLACE,
      autoTreadmillForLocomotion: true,
      initialClip: 'idle',
      paused: false,
      legacyHooks: { stabilizer, softIkRig, crossfader: null, cueDriver: null },
    });
  }

  let activeClip = 'idle';
  let clipTime = 0;
  let lastRoute = mode === 'legacy' ? 'legacy' : 'v2';

  const setClip = (clipKey) => {
    activeClip = clipKey;
    clipTime = 0;
    if (stageV2) {
      const res = stageV2.setClip(clipKey, { hasPreviewGauge: false });
      lastRoute = res?.route || 'legacy';
    } else {
      lastRoute = 'legacy';
    }
  };

  const stepTo = (targetTimeS) => {
    const steps = Math.max(1, Math.round(targetTimeS * STEP_HZ));
    let route = lastRoute;
    for (let s = 0; s < steps; s += 1) {
      clipTime += STEP_DT;
      if (stageV2) {
        const res = stageV2.tick(STEP_DT, { hasPreviewGauge: false });
        route = res?.route || 'legacy';
        if (route === 'v2') continue;
      }
      if (typeof handle.animate === 'function') {
        const timing = previewTiming(handle, activeClip, clipTime, undefined, { allowPreviewGauge: false });
        const actionElapsed = /^(attack|hit_|stagger|death)/.test(activeClip)
          ? clipTime
          : timing?.actionElapsed;
        handle.animate(clipTime, activeClip, { ...timing, actionElapsed, distance: 5 });
        syncPose();
        if (stabilizer) stabilizer.stabilize(activeClip, STEP_DT, clipTime);
        if (softIkRig) softIkRig.applySoftIk(rootGroup, clipTime, activeClip, STEP_DT, 0);
      }
    }
    rootGroup?.updateMatrixWorld?.(true);
    lastRoute = route;
    return { route, timeS: clipTime };
  };

  const evaluateAt = (clipKey, targetTimeS) => {
    setClip(clipKey);
    return stepTo(targetTimeS);
  };

  const getMeta = () => {
    const diag = stageV2?.getDiagnostics?.() || null;
    return {
      route: lastRoute,
      topology: diag?.resolvedTopology || handle?.motionProfile?.archetype || handle?.archetype || 'unknown',
      speciesId: diag?.speciesId || entry?.id || 'unknown',
      preset: handle?.motionFit?.preset || handle?.motionProfile?.preset || null,
      archetype: handle?.motionProfile?.archetype || handle?.archetype || null,
      stageV2Loaded: Boolean(stageV2 && diag?.programLoaded),
    };
  };

  const dispose = () => {
    stageV2?.dispose?.();
  };

  return { setClip, stepTo, evaluateAt, getMeta, dispose };
}

function chooseSpecialClip(handle, meta) {
  const avail = new Set(Array.isArray(handle?.availableActions) ? handle.availableActions : []);
  const id = String(meta?.speciesId || handle?.assetId || '').toLowerCase();
  const isHerbivore = /(?:horse|deer|cattle|sheep|goat|cow|ox|bull|bison|buffalo|elk|moose|llama|alpaca|rabbit|hare|donkey|pony|mule)/.test(id);
  if (/(?:goose|duck|chicken|crane|sparrow|eagle|owl|bird)/.test(id) && avail.has('preen')) return 'preen';
  if (isHerbivore && avail.has('graze')) return 'graze';
  if (/(?:cat|tiger|lion|leopard|panther)/.test(id) && avail.has('prowl')) return 'prowl';
  if (/(?:dog|hound|wolf|fox|husky)/.test(id)) {
    for (const k of ['play_bow', 'pack_howl', 'howl', 'sniff', 'sit', 'prowl', 'attack_pounce']) {
      if (avail.has(k)) return k;
    }
  }
  if (meta?.topology === 'humanoid') {
    for (const k of ['crouch', 'roar', 'stagger', 'attack_charge', 'death']) {
      if (avail.has(k)) return k;
    }
  }
  for (const key of SPECIAL_ACTION_PRIORITY) {
    if (key === 'graze' && !isHerbivore) continue;
    if (avail.has(key)) return key;
  }
  for (const key of avail) {
    if (!['idle', 'walk', 'run', 'sleep', 'rest', 'attack'].includes(key)) return key;
  }
  return 'idle';
}

// ============================================================================
// 5. Complete Creature Motion Evaluation (6 Keyframes + Full Biomechanics JSON)
// ============================================================================

export async function analyzeAndCaptureCreature(entryId, options = {}) {
  const mode = options.mode || 'live';
  const lodLevel = Math.max(0, Math.min(2, Number(options.lod ?? 1) | 0));
  const deps = await getSharedDeps();
  const entry = deps.catalog.get(entryId);
  if (!entry) {
    throw new Error(`Catalog entry not found: ${entryId}`);
  }

  const tBuild0 = performance.now();
  const handle = entry.buildVisual({ id: entryId, lodLevel });
  const buildMs = performance.now() - tBuild0;
  if (!handle?.object3D) {
    throw new Error(`Entry ${entryId} did not return a renderable handle.object3D`);
  }

  const { rootGroup, syncPose } = hydrateThreeSceneGroup(handle.object3D, deps.THREE);
  rootGroup.updateMatrixWorld(true);
  const bindSnap = snapshotSceneState(rootGroup);
  const bindHipBaseline = captureBindHipBaseline(bindSnap);
  const joints = collectRigJoints(rootGroup, handle);
  const bindRotMap = new Map();
  for (const [name, rec] of joints.entries()) {
    bindRotMap.set(name, [rec.rotation.x || 0, rec.rotation.y || 0, rec.rotation.z || 0]);
  }

  const driver = createLiveDriver(entry, handle, rootGroup, syncPose, deps, mode);
  const initialMeta = driver.getMeta();
  const avail = new Set(Array.isArray(handle.availableActions) ? handle.availableActions : []);
  const sleepClip = avail.has('sleep') ? 'sleep' : (avail.has('rest') ? 'rest' : 'sleep');
  const specialClip = chooseSpecialClip(handle, initialMeta);

  const kneeInversionEvents = [];
  const seenInvKeys = new Set();
  const pushInversion = (ev) => {
    const k = `${ev.clip}:${ev.bone}:${ev.reason}`;
    if (!seenInvKeys.has(k)) {
      seenInvKeys.add(k);
      kneeInversionEvents.push(ev);
    }
  };

  let maxHipGapM = 0;
  let worstHipGapDetail = null;
  let minPawY = Infinity;
  let maxStanceFootHoverM = 0;
  let sleepLegFlexDeg = 0;
  let rigidTiltOnly = false;
  const rigidTiltClips = [];

  const checkLocalJointInversions = (clipName, timeS, meta) => {
    for (const [bName, rec] of joints.entries()) {
      if (!/^leg_(?:F|B)?[LR]_lower/.test(bName)) continue;
      const expected = expectedLowerLegSign(bName, meta.topology, meta.archetype);
      if (expected == null) continue;
      const deg = (rec.rotation?.x || 0) * RAD2DEG;
      // Anatomical inversion beyond 6 deg tolerance into wrong sign
      if (expected > 0 && deg < -6.0) {
        pushInversion({
          clip: clipName,
          timeS: round3(timeS),
          bone: bName,
          angleDeg: round2(deg),
          expectedSign: expected,
          reason: 'local_knee_sign_inversion',
        });
      } else if (expected < 0 && deg > 6.0) {
        pushInversion({
          clip: clipName,
          timeS: round3(timeS),
          bone: bName,
          angleDeg: round2(deg),
          expectedSign: expected,
          reason: 'local_knee_sign_inversion',
        });
      }
    }
  };

  const checkRigidTilt = (clipName) => {
    let maxBodyDeg = 0;
    let maxLimbDeg = 0;
    let hasLimbs = false;
    for (const [bName, rec] of joints.entries()) {
      const base = bindRotMap.get(bName) || [0, 0, 0];
      const d = Math.max(
        Math.abs((rec.rotation.x || 0) - base[0]),
        Math.abs((rec.rotation.y || 0) - base[1]),
        Math.abs((rec.rotation.z || 0) - base[2])
      ) * RAD2DEG;
      if (/^(pelvis|torso|chest|body|root_body)$/.test(bName)) {
        if (d > maxBodyDeg) maxBodyDeg = d;
      } else if (/^(leg_|arm_|wing_|neck|head|tail_)/.test(bName)) {
        if (/^(leg_|arm_|wing_)/.test(bName)) hasLimbs = true;
        if (d > maxLimbDeg) maxLimbDeg = d;
      }
    }
    if (hasLimbs && maxBodyDeg > 8.0 && maxLimbDeg < 5.0) {
      rigidTiltOnly = true;
      if (!rigidTiltClips.includes(clipName)) rigidTiltClips.push(clipName);
    }
  };

  const sampleClipSweep = (clipKey, totalSec, pickStrategy) => {
    driver.setClip(clipKey);
    const meta = driver.getMeta();
    const totalSteps = Math.max(1, Math.round(totalSec * STEP_HZ));
    let bestSnap = null;
    let bestScore = -Infinity;
    let bestTimeS = 0;
    let bestJointInfo = null;
    let bestHipGap = 0;
    let bestMinPawY = 0;

    // Sample every 4 steps (~15 Hz) for full sweep speed + accuracy
    for (let s = 1; s <= totalSteps; s += 1) {
      driver.stepTo(STEP_DT);
      const t = s * STEP_DT;
      if (s % 4 !== 0 && s !== totalSteps) continue;

      checkLocalJointInversions(clipKey, t, meta);
      const isCandidateWindow =
        (pickStrategy === 'late' && t >= totalSec * 0.65) ||
        (pickStrategy === 'peak_stride' && t >= 0.15) ||
        (pickStrategy === 'peak_attack' && t >= 0.08 && t <= Math.min(1.2, totalSec)) ||
        (pickStrategy === 'mid' && t >= totalSec * 0.45);

      const snap = snapshotSceneState(rootGroup);
      const geomEvents = inspectGeometricLimbKnees(snap, clipKey, t, meta.topology, meta.archetype);
      for (const ev of geomEvents) pushInversion(ev);

      const hipInfo = measureHipGapForSnapshot(snap, bindHipBaseline);
      if (hipInfo.maxGapM > maxHipGapM) {
        maxHipGapM = hipInfo.maxGapM;
        worstHipGapDetail = { clip: clipKey, timeS: round3(t), bone: hipInfo.worstBone, gapM: round4(hipInfo.maxGapM) };
      }

      const pawInfo = measurePawHeights(snap);
      if (pawInfo.lowestPawY < minPawY) minPawY = pawInfo.lowestPawY;
      if ((clipKey === 'idle' || clipKey === 'walk' || clipKey === 'run') && pawInfo.lowestPawY > maxStanceFootHoverM) {
        // In idle/walk/run (ignoring brief gallop suspension only if no foot near floor; still catches hovering stance)
        if (clipKey !== 'run' || pawInfo.lowestPawY < 0.35) {
          maxStanceFootHoverM = Math.max(maxStanceFootHoverM, Math.max(0, pawInfo.lowestPawY));
        }
      }

      if (clipKey === sleepClip && t >= totalSec * 0.65) {
        for (const [bName, rec] of joints.entries()) {
          if (/^leg_.*_(?:lower|upper)/.test(bName)) {
            const deg = Math.max(Math.abs(rec.rotation?.x || 0), Math.abs(rec.rotation?.z || 0)) * RAD2DEG;
            if (deg > sleepLegFlexDeg) sleepLegFlexDeg = deg;
          }
        }
        checkRigidTilt(clipKey);
      }

      // Compute frame selection score for filmstrip visual keyframe
      let score = 0;
      if (pickStrategy === 'peak_stride') {
        let spread = 0;
        for (const [bName, rec] of joints.entries()) {
          if (/^leg_/.test(bName)) spread += Math.abs(rec.rotation.x || 0);
        }
        score = spread;
      } else if (pickStrategy === 'peak_attack') {
        let energy = 0;
        for (const [bName, rec] of joints.entries()) {
          const base = bindRotMap.get(bName) || [0, 0, 0];
          energy += Math.abs((rec.rotation.x || 0) - base[0]) + Math.abs((rec.rotation.y || 0) - base[1]);
        }
        score = energy;
      } else if (pickStrategy === 'late') {
        score = t;
      } else {
        score = -Math.abs(t - totalSec * 0.7);
      }

      if (isCandidateWindow && score >= bestScore) {
        bestScore = score;
        bestSnap = snap;
        bestTimeS = t;
        bestHipGap = hipInfo.maxGapM;
        bestMinPawY = pawInfo.lowestPawY;
        const flLo = joints.get('leg_FL_lower')?.rotation?.x ?? joints.get('leg_L_lower')?.rotation?.x ?? 0;
        const blLo = joints.get('leg_BL_lower')?.rotation?.x ?? joints.get('leg_R_lower')?.rotation?.x ?? 0;
        bestJointInfo = {
          flLowerDeg: round1(flLo * RAD2DEG),
          blLowerDeg: round1(blLo * RAD2DEG),
          route: driver.getMeta().route,
        };
      }
    }

    return {
      clip: clipKey,
      timeS: round2(bestTimeS),
      snap: bestSnap || snapshotSceneState(rootGroup),
      hipGapM: round4(bestHipGap),
      minPawY: round4(bestMinPawY),
      jointInfo: bestJointInfo || { flLowerDeg: 0, blLowerDeg: 0, route: driver.getMeta().route },
    };
  };

  const keyframes = [
    { id: 'idle_mid',      label: 'IDLE',                     ...sampleClipSweep('idle', 1.2, 'late') },
    { id: 'walk_stride',   label: 'WALK',                     ...sampleClipSweep('walk', 1.35, 'peak_stride') },
    { id: 'run_peak',      label: 'RUN',                      ...sampleClipSweep('run', 1.2, 'peak_stride') },
    { id: 'rest_sleep',    label: sleepClip.toUpperCase(),    ...sampleClipSweep(sleepClip, 1.8, 'late') },
    { id: 'attack_strike', label: 'ATTACK',                   ...sampleClipSweep('attack', 1.2, 'peak_attack') },
    { id: 'clade_special', label: specialClip.toUpperCase(),  ...sampleClipSweep(specialClip, 1.3, 'peak_attack') },
  ];

  const primaryRoutes = new Set(keyframes.map((k) => k.jointInfo.route));
  const summaryRoute = primaryRoutes.size === 1 ? [...primaryRoutes][0] : 'v2+legacy';

  // Also check death/hit_flinch/stagger for rigid-tilt-only regressions
  for (const extraClip of ['death', 'hit_flinch', 'stagger']) {
    if (!avail.has(extraClip)) continue;
    driver.evaluateAt(extraClip, extraClip === 'death' ? 1.0 : 0.35);
    checkRigidTilt(extraClip);
  }

  const finalMeta = driver.getMeta();
  driver.dispose();
  handle.dispose?.();

  const report = {
    entryId,
    mode,
    lodLevel,
    buildMs: round2(buildMs),
    route: summaryRoute,
    topology: finalMeta.topology,
    speciesId: finalMeta.speciesId,
    preset: finalMeta.preset,
    archetype: finalMeta.archetype,
    keyframes: keyframes.map((k) => ({
      id: k.id,
      clip: k.clip,
      timeS: k.timeS,
      route: k.jointInfo.route,
      hipGapM: k.hipGapM,
      minPawY: k.minPawY,
      flLowerDeg: k.jointInfo.flLowerDeg,
      blLowerDeg: k.jointInfo.blLowerDeg,
    })),
    anomalies: {
      kneeInversionEvents,
      kneeInversionCount: kneeInversionEvents.length,
      maxHipGapM: round4(maxHipGapM),
      worstHipGapDetail,
      minPawY: Number.isFinite(minPawY) ? round4(minPawY) : 0,
      maxStanceFootHoverM: round4(maxStanceFootHoverM),
      sleepLegFlexDeg: round2(sleepLegFlexDeg),
      rigidTiltOnly,
      rigidTiltClips,
    },
  };

  return { report, keyframes, bindSnap };
}

function round1(v) {
  return Number.isFinite(v) ? Math.round(v * 10) / 10 : 0;
}

// ============================================================================
// 6. Fast CPU Rasterizer with Fixed y=0 Ground Plane & Contact Shadow
// ============================================================================

function buildCameraBasis(azimuthDeg, elevationDeg) {
  const az = (azimuthDeg * Math.PI) / 180;
  const el = (elevationDeg * Math.PI) / 180;
  const cosEl = Math.cos(el);
  const toCamX = Math.sin(az) * cosEl;
  const toCamY = Math.sin(el);
  const toCamZ = Math.cos(az) * cosEl;
  const fwdX = -toCamX, fwdY = -toCamY, fwdZ = -toCamZ;
  let rx = -fwdZ, rz = fwdX;
  const rLen = Math.hypot(rx, rz) || 1;
  rx /= rLen; rz /= rLen;
  const ux = -rz * fwdY;
  const uy = rz * fwdX - rx * fwdZ;
  const uz = rx * fwdY;
  return {
    toCam: [toCamX, toCamY, toCamZ],
    fwd: [fwdX, fwdY, fwdZ],
    right: [rx, 0, rz],
    up: [ux, uy, uz],
  };
}

function fitCameraToBounds(bounds, azimuthDeg, elevationDeg, options = {}) {
  const fovDeg = options.fovDeg ?? 32;
  const fill = options.fill ?? 0.78;
  const tanHalf = Math.tan((fovDeg * Math.PI) / 360);
  const basis = buildCameraBasis(azimuthDeg, elevationDeg);

  // Include y=0 in bounds so ground line is always framed consistently
  const minY = Math.min(bounds.minY, -0.02);
  const maxY = Math.max(bounds.maxY, 0.2);
  const cx = (bounds.minX + bounds.maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;
  const cz = (bounds.minZ + bounds.maxZ) * 0.5;

  const [rx, ry, rz] = basis.right;
  const [ux, uy, uz] = basis.up;
  const [tcx, tcy, tcz] = basis.toCam;
  const invFillTan = 1 / (fill * tanHalf);

  let dist = 0.08;
  const xs = [bounds.minX, bounds.maxX];
  const ys = [minY, maxY];
  const zs = [bounds.minZ, bounds.maxZ];
  for (let ix = 0; ix < 2; ix += 1) {
    for (let iy = 0; iy < 2; iy += 1) {
      for (let iz = 0; iz < 2; iz += 1) {
        const dx = xs[ix] - cx;
        const dy = ys[iy] - cy;
        const dz = zs[iz] - cz;
        const projR = Math.abs(dx * rx + dy * ry + dz * rz);
        const projU = Math.abs(dx * ux + dy * uy + dz * uz);
        const along = dx * tcx + dy * tcy + dz * tcz;
        const need = along + Math.max(projR, projU) * invFillTan;
        if (need > dist) dist = need;
      }
    }
  }

  return {
    pos: [cx + tcx * dist, cy + tcy * dist, cz + tcz * dist],
    target: [cx, cy, cz],
    fwd: basis.fwd,
    right: basis.right,
    up: basis.up,
    tanHalfFov: tanHalf,
    near: Math.max(0.01, dist * 0.03),
    dist,
    azimuthDeg,
    elevationDeg,
  };
}

function buildFixedGroundShadowMap(mesh, sharedBounds, res = 48) {
  const sizeX = Math.max(0.1, sharedBounds.maxX - sharedBounds.minX);
  const sizeY = Math.max(0.1, sharedBounds.maxY - Math.min(0, sharedBounds.minY));
  const sizeZ = Math.max(0.1, sharedBounds.maxZ - sharedBounds.minZ);
  const pad = Math.max(sizeX, sizeZ) * 0.35 + 0.05;
  const minX = sharedBounds.minX - pad;
  const maxX = sharedBounds.maxX + pad;
  const minZ = sharedBounds.minZ - pad;
  const maxZ = sharedBounds.maxZ + pad;
  const invSpanX = (res - 1) / (maxX - minX);
  const invSpanZ = (res - 1) / (maxZ - minZ);
  const groundY = 0.0; // Strictly locked to world y=0!

  const grid = new Float32Array(res * res);
  const { pos, idx } = mesh;
  const heightScale = 1 / (sizeY * 0.55 + 1e-4);

  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
    const x0 = pos[a], y0 = pos[a + 1], z0 = pos[a + 2];
    const x1 = pos[b], y1 = pos[b + 1], z1 = pos[b + 2];
    const x2 = pos[c], y2 = pos[c + 1], z2 = pos[c + 2];
    const avgY = (y0 + y1 + y2) * (1 / 3);
    const weight = 0.25 + 0.75 / (1 + Math.max(0, avgY - groundY) * heightScale);
    const gx0 = Math.max(0, Math.min(res - 1, Math.floor((Math.min(x0, x1, x2) - minX) * invSpanX)));
    const gx1 = Math.max(0, Math.min(res - 1, Math.ceil((Math.max(x0, x1, x2) - minX) * invSpanX)));
    const gz0 = Math.max(0, Math.min(res - 1, Math.floor((Math.min(z0, z1, z2) - minZ) * invSpanZ)));
    const gz1 = Math.max(0, Math.min(res - 1, Math.ceil((Math.max(z0, z1, z2) - minZ) * invSpanZ)));
    for (let gz = gz0; gz <= gz1; gz += 1) {
      const row = gz * res;
      for (let gx = gx0; gx <= gx1; gx += 1) {
        if (weight > grid[row + gx]) grid[row + gx] = weight;
      }
    }
  }

  // Fast 1-pass separable blur
  const tmp = new Float32Array(res * res);
  const r = 2;
  const inv = 1 / (r * 2 + 1);
  for (let z = 0; z < res; z += 1) {
    const row = z * res;
    for (let x = 0; x < res; x += 1) {
      let sum = 0;
      for (let k = -r; k <= r; k += 1) sum += grid[row + Math.max(0, Math.min(res - 1, x + k))];
      tmp[row + x] = sum * inv;
    }
  }
  for (let x = 0; x < res; x += 1) {
    for (let z = 0; z < res; z += 1) {
      let sum = 0;
      for (let k = -r; k <= r; k += 1) sum += tmp[Math.max(0, Math.min(res - 1, z + k)) * res + x];
      grid[z * res + x] = sum * inv;
    }
  }

  return { res, minX, maxX, minZ, maxZ, invSpanX, invSpanZ, grid, groundY };
}

function softTone(v) {
  if (v <= 0) return 0;
  if (v <= 0.92) return v;
  return 0.92 + 0.08 * Math.tanh((v - 0.92) / 0.24);
}

class FilmstripRasterizer {
  constructor(panelSize, ssaa = 2) {
    this.panelSize = panelSize;
    this.ssaa = ssaa;
    this.rw = panelSize * ssaa;
    this.rh = panelSize * ssaa;
    this.fb = new Uint8Array(this.rw * this.rh * 4);
    this.zBuf = new Float32Array(this.rw * this.rh);
    this.outPanel = new Uint8Array(panelSize * panelSize * 4);
  }

  renderPanel(mesh, sharedBounds, camera) {
    const { rw, rh, fb, zBuf } = this;
    zBuf.fill(0);
    const shadowMap = buildFixedGroundShadowMap(mesh, sharedBounds);
    this._renderBackdropAndZeroFloor(camera, sharedBounds, shadowMap);
    this._renderMesh(mesh, camera);
    // In side view, draw a crisp horizontal y=0 reference axis hairline at z=0
    if (Math.abs(camera.azimuthDeg - 90) < 1) {
      this._drawGroundAxisLine(camera, sharedBounds);
    }
    return this._downsample();
  }

  _renderBackdropAndZeroFloor(camera, bounds, shadowMap) {
    const { rw, rh, fb } = this;
    const [cx, cy, cz] = camera.pos;
    const [fx, fy, fz] = camera.fwd;
    const [rx, , rz] = camera.right;
    const [ux, uy, uz] = camera.up;
    const tanH = camera.tanHalfFov;
    const groundY = 0.0;

    const midX = (bounds.minX + bounds.maxX) * 0.5;
    const midZ = (bounds.minZ + bounds.maxZ) * 0.5;
    const span = Math.max(bounds.maxX - bounds.minX, bounds.maxZ - bounds.minZ, 0.4);
    const floorRadius = span * 2.2;
    const floorR2 = floorRadius * floorRadius;
    const invFloorR2 = 1 / floorR2;
    const gridStep = span <= 0.6 ? 0.1 : span <= 2.2 ? 0.25 : 0.5;
    const invGrid = 1 / gridStep;

    const sRes = shadowMap.res;
    const sGrid = shadowMap.grid;
    const sResM1 = sRes - 1;
    const invRh = 1 / rh;
    const invRw = 1 / rw;
    const ndcStepX = 2 * invRw * tanH;

    for (let y = 0; y < rh; y += 1) {
      const vFrac = y * invRh;
      const bgR = 204 + vFrac * 18;
      const bgG = 210 + vFrac * 17;
      const bgB = 220 + vFrac * 14;
      const ndcY = (1 - 2 * (y + 0.5) * invRh) * tanH;
      const rayY = fy + uy * ndcY;
      const rowOff = y * rw * 4;

      const canHit = cy > groundY + 1e-4 && rayY < -1e-4;
      const t = canHit ? (groundY - cy) / rayY : -1;
      if (!canHit || t <= 0 || t > camera.dist * 14) {
        const r8 = bgR | 0, g8 = bgG | 0, b8 = bgB | 0;
        for (let x = 0, idx = rowOff; x < rw; x += 1, idx += 4) {
          fb[idx] = r8; fb[idx + 1] = g8; fb[idx + 2] = b8; fb[idx + 3] = 255;
        }
        continue;
      }

      const ndcX0 = (-1 + invRw) * tanH;
      let hitX = cx + t * (fx + ux * ndcY + rx * ndcX0);
      let hitZ = cz + t * (fz + uz * ndcY + rz * ndcX0);
      const stepX = t * rx * ndcStepX;
      const stepZ = t * rz * ndcStepX;
      const pxW = Math.hypot(stepX, stepZ);
      const lineHalf = Math.max(gridStep * 0.025, pxW * 0.6);

      for (let x = 0, idx = rowOff; x < rw; x += 1, idx += 4) {
        const dx = hitX - midX;
        const dz = hitZ - midZ;
        const distSq = dx * dx + dz * dz;
        if (distSq >= floorR2) {
          fb[idx] = bgR | 0; fb[idx + 1] = bgG | 0; fb[idx + 2] = bgB | 0; fb[idx + 3] = 255;
        } else {
          const radial = 1 - distSq * invFloorR2;
          const alpha = radial * radial;
          let fr = bgR + 12 * alpha;
          let fg = bgG + 12 * alpha;
          let fbC = bgB + 9 * alpha;

          const gx = Math.abs(hitX - Math.round(hitX * invGrid) * gridStep);
          const gz = Math.abs(hitZ - Math.round(hitZ * invGrid) * gridStep);
          const dMin = gx < gz ? gx : gz;
          if (dMin < lineHalf) {
            const isOriginAxis = Math.abs(hitX) < lineHalf * 1.4 || Math.abs(hitZ) < lineHalf * 1.4;
            const k = 1 - (isOriginAxis ? 0.24 : 0.12) * alpha * (1 - dMin / lineHalf);
            fr *= k; fg *= k; fbC *= k;
          }

          if (hitX > shadowMap.minX && hitX < shadowMap.maxX && hitZ > shadowMap.minZ && hitZ < shadowMap.maxZ) {
            const fxS = (hitX - shadowMap.minX) * shadowMap.invSpanX;
            const fzS = (hitZ - shadowMap.minZ) * shadowMap.invSpanZ;
            const ix0 = fxS | 0, iz0 = fzS | 0;
            const ix1 = ix0 < sResM1 ? ix0 + 1 : sResM1;
            const iz1 = iz0 < sResM1 ? iz0 + 1 : sResM1;
            const tx = fxS - ix0, tz = fzS - iz0;
            const r0 = iz0 * sRes, r1 = iz1 * sRes;
            const occ =
              (sGrid[r0 + ix0] * (1 - tx) + sGrid[r0 + ix1] * tx) * (1 - tz) +
              (sGrid[r1 + ix0] * (1 - tx) + sGrid[r1 + ix1] * tx) * tz;
            if (occ > 0.002) {
              const sm = 1 - occ * 0.36;
              fr *= sm; fg *= sm; fbC *= sm * 1.015;
            }
          }
          fb[idx] = fr > 255 ? 255 : fr < 0 ? 0 : fr | 0;
          fb[idx + 1] = fg > 255 ? 255 : fg < 0 ? 0 : fg | 0;
          fb[idx + 2] = fbC > 255 ? 255 : fbC < 0 ? 0 : fbC | 0;
          fb[idx + 3] = 255;
        }
        hitX += stepX;
        hitZ += stepZ;
      }
    }
  }

  _drawGroundAxisLine(camera, bounds) {
    const { rw, rh, fb } = this;
    const [px, py, pz] = camera.pos;
    const [fx, fy, fz] = camera.fwd;
    const [rx, ry, rz] = camera.right;
    const [ux, uy, uz] = camera.up;
    const halfW = rw * 0.5;
    const halfH = rh * 0.5;
    const projScale = halfH / camera.tanHalfFov;
    const midX = (bounds.minX + bounds.maxX) * 0.5;
    const z0 = bounds.minZ - 0.15;
    const z1 = bounds.maxZ + 0.15;

    const project = (wx, wy, wz) => {
      const dx = wx - px, dy = wy - py, dz = wz - pz;
      const cd = dx * fx + dy * fy + dz * fz;
      if (cd < camera.near) return null;
      const cx = dx * rx + dy * ry + dz * rz;
      const cy = dx * ux + dy * uy + dz * uz;
      return [Math.round(halfW + (cx / cd) * projScale), Math.round(halfH - (cy / cd) * projScale)];
    };
    const p0 = project(midX, 0, z0);
    const p1 = project(midX, 0, z1);
    if (p0 && p1) {
      drawLine(fb, rw, rh, p0[0], p0[1], p1[0], p1[1], 42, 138, 128, 195);
      drawLine(fb, rw, rh, p0[0], p0[1] + 1, p1[0], p1[1] + 1, 42, 138, 128, 120);
    }
  }

  _renderMesh(mesh, camera) {
    const { vertexCount, pos, nrm, col, idx } = mesh;
    const { rw, rh, fb, zBuf } = this;
    const [px, py, pz] = camera.pos;
    const [fx, fy, fz] = camera.fwd;
    const [rx, ry, rz] = camera.right;
    const [ux, uy, uz] = camera.up;
    const near = camera.near;
    const halfW = rw * 0.5;
    const halfH = rh * 0.5;
    const projScale = halfH / camera.tanHalfFov;

    const camD = new Float32Array(vertexCount);
    const scrX = new Float32Array(vertexCount);
    const scrY = new Float32Array(vertexCount);
    const shR = new Float32Array(vertexCount);
    const shG = new Float32Array(vertexCount);
    const shB = new Float32Array(vertexCount);

    let kx = rx * 0.48 - fx * 0.46, ky = 0.74 - fy * 0.46, kz = rz * 0.48 - fz * 0.46;
    const kLen = Math.hypot(kx, ky, kz) || 1;
    kx /= kLen; ky /= kLen; kz /= kLen;
    let lx = -rx * 0.65 - fx * 0.35, ly = 0.45 - fy * 0.35, lz = -rz * 0.65 - fz * 0.35;
    const lLen = Math.hypot(lx, ly, lz) || 1;
    lx /= lLen; ly /= lLen; lz /= lLen;

    for (let i = 0; i < vertexCount; i += 1) {
      const i3 = i * 3;
      const dx = pos[i3] - px, dy = pos[i3 + 1] - py, dz = pos[i3 + 2] - pz;
      const cd = dx * fx + dy * fy + dz * fz;
      camD[i] = cd;
      if (cd >= near) {
        const invD = projScale / cd;
        scrX[i] = halfW + (dx * rx + dy * ry + dz * rz) * invD;
        scrY[i] = halfH - (dx * ux + dy * uy + dz * uz) * invD;
      }
      const nx = nrm[i3], ny = nrm[i3 + 1], nz = nrm[i3 + 2];
      const ndlK = Math.max(0, nx * kx + ny * ky + nz * kz);
      const ndlF = Math.max(0, nx * lx + ny * ly + nz * lz);
      const hemi = 0.5 + 0.5 * ny;
      const light = 0.36 + hemi * 0.22 + ndlK * 0.62 + ndlF * 0.22;
      shR[i] = softTone(col[i3] * light) * 255;
      shG[i] = softTone(col[i3 + 1] * light) * 255;
      shB[i] = softTone(col[i3 + 2] * light) * 255;
    }

    for (let t = 0; t < idx.length; t += 3) {
      const v0 = idx[t], v1 = idx[t + 1], v2 = idx[t + 2];
      const d0 = camD[v0], d1 = camD[v1], d2 = camD[v2];
      if (d0 < near || d1 < near || d2 < near) continue;
      const x0 = scrX[v0], y0 = scrY[v0];
      const x1 = scrX[v1], y1 = scrY[v1];
      const x2 = scrX[v2], y2 = scrY[v2];
      let area = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0);
      if (Math.abs(area) < 0.05) continue;

      let ax = x0, ay = y0, aiz = 1 / d0, ar = shR[v0], ag = shG[v0], ab = shB[v0];
      let bx = x1, by = y1, biz = 1 / d1, br = shR[v1], bg = shG[v1], bb = shB[v1];
      let cx2 = x2, cy2 = y2, ciz = 1 / d2, cr = shR[v2], cg = shG[v2], cb = shB[v2];
      if (area < 0) {
        area = -area;
        const tx = bx, ty = by, tiz = biz, tr = br, tg = bg, tb = bb;
        bx = cx2; by = cy2; biz = ciz; br = cr; bg = cg; bb = cb;
        cx2 = tx; cy2 = ty; ciz = tiz; cr = tr; cg = tg; cb = tb;
      }

      const minX = Math.max(0, Math.floor(Math.min(ax, bx, cx2)));
      const maxX = Math.min(rw - 1, Math.ceil(Math.max(ax, bx, cx2)));
      const minY = Math.max(0, Math.floor(Math.min(ay, by, cy2)));
      const maxY = Math.min(rh - 1, Math.ceil(Math.max(ay, by, cy2)));
      if (minX > maxX || minY > maxY) continue;

      const invArea = 1 / area;
      const a01 = ay - by, b01 = bx - ax;
      const a12 = by - cy2, b12 = cx2 - bx;
      const a20 = cy2 - ay, b20 = ax - cx2;
      const sx0 = minX + 0.5, sy0 = minY + 0.5;
      let w0Row = (bx - ax) * (sy0 - ay) - (by - ay) * (sx0 - ax);
      let w1Row = (cx2 - bx) * (sy0 - by) - (cy2 - by) * (sx0 - bx);
      let w2Row = (ax - cx2) * (sy0 - cy2) - (ay - cy2) * (sx0 - cx2);

      for (let py = minY; py <= maxY; py += 1) {
        let w0 = w0Row, w1 = w1Row, w2 = w2Row;
        let pix = py * rw + minX;
        for (let px2 = minX; px2 <= maxX; px2 += 1, pix += 1) {
          if (w0 >= -1e-4 && w1 >= -1e-4 && w2 >= -1e-4) {
            const k0 = w1 * invArea;
            const k1 = w2 * invArea;
            const k2 = w0 * invArea;
            const invZ = k0 * aiz + k1 * biz + k2 * ciz;
            if (invZ > zBuf[pix]) {
              zBuf[pix] = invZ;
              const o4 = pix * 4;
              const rr = k0 * ar + k1 * br + k2 * cr;
              const gg = k0 * ag + k1 * bg + k2 * cg;
              const bb2 = k0 * ab + k1 * bb + k2 * cb;
              fb[o4] = rr > 255 ? 255 : rr < 0 ? 0 : rr | 0;
              fb[o4 + 1] = gg > 255 ? 255 : gg < 0 ? 0 : gg | 0;
              fb[o4 + 2] = bb2 > 255 ? 255 : bb2 < 0 ? 0 : bb2 | 0;
              fb[o4 + 3] = 255;
            }
          }
          w0 += a01; w1 += a12; w2 += a20;
        }
        w0Row += b01; w1Row += b12; w2Row += b20;
      }
    }
  }

  _downsample() {
    const { panelSize, ssaa, rw, fb, outPanel } = this;
    if (ssaa === 1) {
      outPanel.set(fb);
      return outPanel;
    }
    const rowStride = rw * 4;
    for (let y = 0; y < panelSize; y += 1) {
      const r0 = y * 2 * rowStride;
      const r1 = r0 + rowStride;
      let dst = y * panelSize * 4;
      for (let x = 0; x < panelSize; x += 1, dst += 4) {
        const s = x * 8;
        const a0 = r0 + s, a1 = a0 + 4, b0 = r1 + s, b1 = b0 + 4;
        outPanel[dst]     = (fb[a0]     + fb[a1]     + fb[b0]     + fb[b1]     + 2) >> 2;
        outPanel[dst + 1] = (fb[a0 + 1] + fb[a1 + 1] + fb[b0 + 1] + fb[b1 + 1] + 2) >> 2;
        outPanel[dst + 2] = (fb[a0 + 2] + fb[a1 + 2] + fb[b0 + 2] + fb[b1 + 2] + 2) >> 2;
        outPanel[dst + 3] = 255;
      }
    }
    return outPanel;
  }
}

// ============================================================================
// 7. Crisp 5x7 Pixel Font, Primitives & Zero-Dependency PNG Encoder
// ============================================================================

const FONT_5X7 = {
  ' ': [0, 0, 0, 0, 0, 0, 0],
  '!': [4, 4, 4, 4, 4, 0, 4],
  '#': [10, 31, 10, 10, 31, 10, 0],
  '%': [25, 26, 4, 4, 11, 19, 0],
  '(': [2, 4, 8, 8, 8, 4, 2],
  ')': [8, 4, 2, 2, 2, 4, 8],
  '+': [0, 4, 4, 31, 4, 4, 0],
  ',': [0, 0, 0, 0, 4, 4, 8],
  '-': [0, 0, 0, 31, 0, 0, 0],
  '.': [0, 0, 0, 0, 0, 12, 12],
  '/': [1, 2, 2, 4, 8, 8, 16],
  '0': [14, 17, 19, 21, 25, 17, 14],
  '1': [4, 12, 4, 4, 4, 4, 14],
  '2': [14, 17, 1, 2, 4, 8, 31],
  '3': [30, 1, 1, 14, 1, 1, 30],
  '4': [2, 6, 10, 18, 31, 2, 2],
  '5': [31, 16, 30, 1, 1, 17, 14],
  '6': [6, 8, 16, 30, 17, 17, 14],
  '7': [31, 1, 2, 4, 8, 8, 8],
  '8': [14, 17, 17, 14, 17, 17, 14],
  '9': [14, 17, 17, 15, 1, 2, 12],
  ':': [0, 4, 4, 0, 4, 4, 0],
  '=': [0, 0, 31, 0, 31, 0, 0],
  '_': [0, 0, 0, 0, 0, 0, 31],
  '|': [4, 4, 4, 4, 4, 4, 4],
  'A': [14, 17, 17, 31, 17, 17, 17],
  'B': [30, 17, 17, 30, 17, 17, 30],
  'C': [14, 17, 16, 16, 16, 17, 14],
  'D': [28, 18, 17, 17, 17, 18, 28],
  'E': [31, 16, 16, 30, 16, 16, 31],
  'F': [31, 16, 16, 30, 16, 16, 16],
  'G': [14, 17, 16, 23, 17, 17, 15],
  'H': [17, 17, 17, 31, 17, 17, 17],
  'I': [14, 4, 4, 4, 4, 4, 14],
  'J': [7, 2, 2, 2, 18, 18, 12],
  'K': [17, 18, 20, 24, 20, 18, 17],
  'L': [16, 16, 16, 16, 16, 16, 31],
  'M': [17, 27, 21, 21, 17, 17, 17],
  'N': [17, 25, 21, 19, 17, 17, 17],
  'O': [14, 17, 17, 17, 17, 17, 14],
  'P': [30, 17, 17, 30, 16, 16, 16],
  'Q': [14, 17, 17, 17, 21, 18, 13],
  'R': [30, 17, 17, 30, 20, 18, 17],
  'S': [15, 16, 16, 14, 1, 1, 30],
  'T': [31, 4, 4, 4, 4, 4, 4],
  'U': [17, 17, 17, 17, 17, 17, 14],
  'V': [17, 17, 17, 17, 17, 10, 4],
  'W': [17, 17, 17, 21, 21, 27, 17],
  'X': [17, 17, 10, 4, 10, 17, 17],
  'Y': [17, 17, 10, 4, 4, 4, 4],
  'Z': [31, 1, 2, 4, 8, 16, 31],
};

function fillRect(buf, w, h, x, y, rw, rh, r, g, b, a = 255) {
  const x0 = Math.max(0, x | 0), y0 = Math.max(0, y | 0);
  const x1 = Math.min(w, (x + rw) | 0), y1 = Math.min(h, (y + rh) | 0);
  const invA = 255 - a;
  for (let py = y0; py < y1; py += 1) {
    let o = (py * w + x0) * 4;
    for (let px = x0; px < x1; px += 1, o += 4) {
      if (a >= 255) {
        buf[o] = r; buf[o + 1] = g; buf[o + 2] = b; buf[o + 3] = 255;
      } else {
        buf[o]     = (r * a + buf[o]     * invA + 127) >> 8;
        buf[o + 1] = (g * a + buf[o + 1] * invA + 127) >> 8;
        buf[o + 2] = (b * a + buf[o + 2] * invA + 127) >> 8;
        buf[o + 3] = 255;
      }
    }
  }
}

function drawLine(buf, w, h, x0, y0, x1, y1, r, g, b, a = 255) {
  let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
  let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  const invA = 255 - a;
  while (true) {
    if (x0 >= 0 && x0 < w && y0 >= 0 && y0 < h) {
      const o = (y0 * w + x0) * 4;
      buf[o]     = (r * a + buf[o]     * invA + 127) >> 8;
      buf[o + 1] = (g * a + buf[o + 1] * invA + 127) >> 8;
      buf[o + 2] = (b * a + buf[o + 2] * invA + 127) >> 8;
      buf[o + 3] = 255;
    }
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

function drawText(buf, w, h, x, y, text, scale = 1, r = 240, g = 244, b = 250) {
  const s = String(text || '').toUpperCase();
  let cx = x | 0;
  for (let i = 0; i < s.length; i += 1) {
    const glyph = FONT_5X7[s[i]] || FONT_5X7[' '];
    for (let row = 0; row < 7; row += 1) {
      const bits = glyph[row];
      for (let col = 0; col < 5; col += 1) {
        if ((bits >> (4 - col)) & 1) {
          fillRect(buf, w, h, cx + col * scale, y + row * scale, scale, scale, r, g, b, 255);
        }
      }
    }
    cx += 6 * scale;
  }
}

function drawBadge(buf, w, h, x, y, text, bg = [20, 26, 36, 210], fg = [238, 244, 252]) {
  const s = String(text || '').toUpperCase();
  const tw = s.length * 6;
  fillRect(buf, w, h, x, y, tw + 8, 13, bg[0], bg[1], bg[2], bg[3] ?? 210);
  drawText(buf, w, h, x + 4, y + 3, s, 1, fg[0], fg[1], fg[2]);
}

function blitPanel(sheet, sheetW, dstX, dstY, panel, size) {
  for (let y = 0; y < size; y += 1) {
    const srcOff = y * size * 4;
    const dstOff = ((dstY + y) * sheetW + dstX) * 4;
    sheet.set(panel.subarray(srcOff, srcOff + size * 4), dstOff);
  }
}

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

function encodePngRgba(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;

  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y += 1) {
    const rowOff = y * (1 + width * 4);
    raw[rowOff] = 0;
    const srcOff = y * width * 4;
    raw.set(rgba.subarray(srcOff, srcOff + width * 4), rowOff + 1);
  }
  const compressed = deflateSync(raw, { level: 6 });
  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// ============================================================================
// 8. Filmstrip Composer (2 Rows x 6 Columns: SIDE +X & FRONT 3/4)
// ============================================================================

export async function renderCreatureMotionFilmstrip(options) {
  const tStart = performance.now();
  const entryId = options.entry;
  const size = Math.max(128, Math.min(512, Number(options.size ?? 240) | 0));
  const ssaa = Math.max(1, Math.min(2, Number(options.ssaa ?? (size <= 280 ? 2 : 1)) | 0));

  const { report, keyframes, bindSnap } = await analyzeAndCaptureCreature(entryId, {
    mode: options.mode || 'live',
    lod: options.lod ?? 1,
  });

  // Compute shared union bounds across bind + all 6 keyframes so scale & y=0 line stay locked
  const sharedBounds = createEmptyBounds();
  mergeBounds(sharedBounds, bindSnap.mesh.bounds);
  for (const kf of keyframes) {
    mergeBounds(sharedBounds, kf.snap.mesh.bounds);
  }
  // Ensure generous y=0 floor framing
  sharedBounds.minY = Math.min(sharedBounds.minY, -0.02);

  const camSide = fitCameraToBounds(sharedBounds, 90, 5, { fill: 0.78 });
  const camFront34 = fitCameraToBounds(sharedBounds, 38, 16, { fill: 0.78 });
  const raster = new FilmstripRasterizer(size, ssaa);

  const cols = keyframes.length; // 6
  const rows = 2;
  const gap = 3;
  const pad = 4;
  const headerH = 44;
  const sheetW = pad * 2 + cols * size + (cols - 1) * gap;
  const sheetH = headerH + pad * 2 + rows * size + (rows - 1) * gap;
  const sheet = new Uint8Array(sheetW * sheetH * 4);

  fillRect(sheet, sheetW, sheetH, 0, 0, sheetW, sheetH, 22, 27, 35, 255);
  fillRect(sheet, sheetW, sheetH, 0, headerH - 1, sheetW, 1, 66, 78, 96, 255);

  const prefix = options.label ? `${options.label} | ` : '';
  const title = `${prefix}${entryId} | ${report.route.toUpperCase()} | TOPO:${report.topology} | PRESET:${report.preset || 'NONE'}`;
  drawText(sheet, sheetW, sheetH, 10, 7, title, 1, 240, 245, 252);

  const a = report.anomalies;
  const invColor = a.kneeInversionCount > 0 ? [185, 42, 42, 235] : [36, 128, 72, 220];
  const gapColor = a.maxHipGapM > 0.04 ? [185, 42, 42, 235] : [36, 128, 72, 220];
  const hoverColor = a.maxStanceFootHoverM > 0.045 ? [190, 110, 28, 235] : [36, 128, 72, 220];
  const sleepColor = a.sleepLegFlexDeg < 10 ? [185, 42, 42, 235] : [36, 128, 72, 220];

  let bx = 10;
  const pills = [
    { txt: `KNEE_INV:${a.kneeInversionCount}`, bg: invColor },
    { txt: `HIP_GAP:${(a.maxHipGapM * 100).toFixed(1)}CM`, bg: gapColor },
    { txt: `HOVER:${(a.maxStanceFootHoverM * 100).toFixed(1)}CM`, bg: hoverColor },
    { txt: `MIN_Y:${(a.minPawY * 100).toFixed(1)}CM`, bg: [46, 60, 82, 225] },
    { txt: `SLEEP_FLEX:${a.sleepLegFlexDeg.toFixed(0)}DEG`, bg: sleepColor },
    { txt: `RIGID_TILT:${a.rigidTiltOnly ? 'YES' : 'NO'}`, bg: a.rigidTiltOnly ? [185, 42, 42, 235] : [36, 128, 72, 220] },
  ];
  for (const p of pills) {
    drawBadge(sheet, sheetW, sheetH, bx, 22, p.txt, p.bg);
    bx += p.txt.length * 6 + 14;
  }

  for (let c = 0; c < cols; c += 1) {
    const kf = keyframes[c];
    const dstX = pad + c * (size + gap);

    // Row 0: SIDE +X
    const y0 = headerH + pad;
    const panelSide = raster.renderPanel(kf.snap.mesh, sharedBounds, camSide);
    blitPanel(sheet, sheetW, dstX, y0, panelSide, size);
    drawBadge(sheet, sheetW, sheetH, dstX + 6, y0 + 6, `SIDE | ${kf.label} (${kf.timeS}S)`);
    drawBadge(
      sheet, sheetW, sheetH,
      dstX + 6, y0 + size - 19,
      `GAP:${(kf.hipGapM * 100).toFixed(1)}CM Y:${(kf.minPawY * 100).toFixed(1)}CM`,
      kf.hipGapM > 0.04 ? [155, 36, 36, 210] : [20, 28, 38, 195]
    );

    // Row 1: FRONT 3/4
    const y1 = headerH + pad + size + gap;
    const panelFront = raster.renderPanel(kf.snap.mesh, sharedBounds, camFront34);
    blitPanel(sheet, sheetW, dstX, y1, panelFront, size);
    drawBadge(sheet, sheetW, sheetH, dstX + 6, y1 + 6, `3/4 | ${kf.label}`);
    drawBadge(
      sheet, sheetW, sheetH,
      dstX + 6, y1 + size - 19,
      `FL:${kf.jointInfo.flLowerDeg} BL:${kf.jointInfo.blLowerDeg}`,
      [20, 28, 38, 195]
    );
  }

  const pngBytes = encodePngRgba(sheetW, sheetH, sheet);
  if (options.out) {
    const outAbs = path.resolve(options.out);
    fs.mkdirSync(path.dirname(outAbs), { recursive: true });
    fs.writeFileSync(outAbs, pngBytes);
  }

  const fullReport = {
    ...report,
    out: options.out ? path.resolve(options.out) : null,
    width: sheetW,
    height: sheetH,
    bytes: pngBytes.byteLength,
    totalMs: round2(performance.now() - tStart),
  };

  if (options.jsonOut) {
    const jsonAbs = path.resolve(options.jsonOut);
    fs.mkdirSync(path.dirname(jsonAbs), { recursive: true });
    fs.writeFileSync(jsonAbs, JSON.stringify(fullReport, null, 2));
  }

  return fullReport;
}

// ============================================================================
// 9. CLI Entrypoint
// ============================================================================

function parseCliArgs(argv) {
  const args = {
    entries: [],
    out: null,
    outDir: null,
    jsonOut: null,
    mode: 'live',
    size: 240,
    lod: 1,
    ssaa: 2,
    label: null,
    prefix: '',
    json: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const tok = argv[i];
    if (tok === '--help' || tok === '-h') args.help = true;
    else if (tok === '--json') args.json = true;
    else if (tok === '--entry') args.entries.push(argv[++i]);
    else if (tok === '--out') args.out = argv[++i];
    else if (tok === '--out-dir') args.outDir = argv[++i];
    else if (tok === '--json-out') args.jsonOut = argv[++i];
    else if (tok === '--mode') args.mode = argv[++i] || 'live';
    else if (tok === '--size') args.size = Number(argv[++i] || 240);
    else if (tok === '--lod') args.lod = Number(argv[++i] || 1);
    else if (tok === '--ssaa') args.ssaa = Number(argv[++i] || 2);
    else if (tok === '--label') args.label = argv[++i] || null;
    else if (tok === '--prefix') args.prefix = argv[++i] || '';
    else throw new Error(`Unknown CLI argument: ${tok}`);
  }
  return args;
}

async function main() {
  const args = parseCliArgs(process.argv.slice(2));
  if (args.help || args.entries.length === 0) {
    console.log([
      'Headless CPU Animated Multi-Frame Creature Motion Filmstrip Renderer',
      'Usage:',
      '  node scripts/engineering/render-creature-motion-filmstrip.mjs --entry <id> --out <out.png> [--json-out <out.json>] [options]',
      '  node scripts/engineering/render-creature-motion-filmstrip.mjs --entry <id1> --entry <id2> --out-dir <dir> [--prefix before_] [options]',
      'Options:',
      '  --mode <live|v2|legacy>   Motion runtime mode (default: live)',
      '  --size <px>               Per-frame panel size (default: 240)',
      '  --lod <0|1|2>             LOD level (default: 1)',
      '  --ssaa <1|2>              Supersampling factor (default: 2)',
      '  --label "<text>"          Header prefix label',
      '  --prefix "<text>"         Filename prefix when using --out-dir',
      '  --json                    Print JSON report to stdout',
    ].join('\n'));
    return;
  }

  const results = [];
  for (const entryId of args.entries) {
    const outPath = args.outDir
      ? path.join(args.outDir, `${args.prefix}${entryId}.png`)
      : args.out;
    const jsonOutPath = args.outDir
      ? path.join(args.outDir, `${args.prefix}${entryId}.json`)
      : args.jsonOut;
    const res = await renderCreatureMotionFilmstrip({
      entry: entryId,
      out: outPath,
      jsonOut: jsonOutPath,
      mode: args.mode,
      size: args.size,
      lod: args.lod,
      ssaa: args.ssaa,
      label: args.label,
    });
    results.push(res);
    if (!args.json) {
      const a = res.anomalies;
      console.log(
        `[filmstrip] ${res.entryId} (${res.route}/${res.topology}) -> ${res.out || '(no-png)'} ` +
        `kneeInv=${a.kneeInversionCount} hipGap=${(a.maxHipGapM * 100).toFixed(1)}cm ` +
        `hover=${(a.maxStanceFootHoverM * 100).toFixed(1)}cm minPawY=${(a.minPawY * 100).toFixed(1)}cm ` +
        `sleepFlex=${a.sleepLegFlexDeg}deg rigidTilt=${a.rigidTiltOnly} (${res.totalMs}ms)`
      );
    }
  }

  if (args.json) {
    console.log(JSON.stringify(results.length === 1 ? results[0] : results, null, 2));
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main().catch((err) => {
    console.error(`[render-creature-motion-filmstrip] ERROR: ${err instanceof Error ? err.message : String(err)}`);
    process.exitCode = 1;
  });
}
