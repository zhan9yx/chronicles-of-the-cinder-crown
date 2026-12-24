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
import { Matrix4, Vector3 } from 'three';

import { ensureHeadlessThreeRuntime, loadEnabledCatalogMap } from './check-motion-quality.mjs';
import {
  FilmstripRasterizer,
  blitPanel,
  drawBadge,
  drawLine,
  drawText,
  encodePngRgba,
  fillRect,
  fitCameraToBounds,
  projectToPanel,
} from './lib/qa-raster.mjs';
import { classifyCreatureClade, detectSpeciesActionMismatches } from './lib/creature-clade.mjs';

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
let cachedFallbackEntries = null;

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
      previewClips: timingMod.previewClips,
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

/**
 * World-routed catalog entry first; entries outside the world route (for example the
 * race facial rigs) fall back to their enabled pack descriptor so every registry
 * creature can be filmed.
 */
async function resolveCatalogEntry(deps, entryId) {
  const hit = deps.catalog.get(entryId);
  if (hit) return hit;
  if (!cachedFallbackEntries) {
    cachedFallbackEntries = new Map();
    const { packSources, readDescriptor } = await import('../../src/core/asset_runtime/PackSources.js');
    for (const record of packSources()) {
      if (record.enabled === false) continue;
      const desc = await readDescriptor(record);
      for (const entry of desc.entries || []) {
        if (!cachedFallbackEntries.has(entry.id)) cachedFallbackEntries.set(entry.id, { ...entry, packId: desc.packId, domain: desc.domain });
      }
    }
  }
  return cachedFallbackEntries.get(entryId) || null;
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
      const trackSamples = activeBone && /^(pelvis|torso|chest|abdomen|body|leg_.*_upper|foot_|paw_|hoof_|head|neck|skull|jaw)/.test(activeBone);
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

  const hookFailures = [];
  // Showcase hooks measure the scene with three's Box3; avatar scenes built from
  // plain geometry records cannot be measured, so those run without the hook.
  const guard = (label, make) => {
    try {
      return make();
    } catch (err) {
      hookFailures.push(`${label}: ${err instanceof Error ? err.message : String(err)}`);
      return null;
    }
  };

  if (mode !== 'legacy' && programV2) {
    stabilizer = guard('stabilizer', () => new ShowcaseAnatomicalStabilizer(rootGroup, subject));
    softIkRig = guard('softIk', () => new ShowcaseSoftIkRig(rootGroup, subject));
    stageV2 = guard('motionStageV2', () => new MotionStageV2({
      program: programV2,
      rootGroup,
      handle,
      subject,
      presentationMode: PRESENTATION_MODES.IN_PLACE,
      autoTreadmillForLocomotion: true,
      initialClip: 'idle',
      paused: false,
      legacyHooks: { stabilizer, softIkRig, crossfader: null, cueDriver: null },
    }));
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
        // Same three call shapes as assetViewerApp's legacy tick.
        if (!handle.nativePreview && handle.craftTier === 'v2_sculpted') {
          handle.animate(activeClip, clipTime);
        } else if (handle.nativePreview) {
          const once = /^(attack|hit_|stagger|cast|parry|dodge|special)/.test(activeClip);
          const nativeTiming = previewTiming(handle, activeClip, clipTime, undefined);
          const actionElapsed = Number.isFinite(nativeTiming?.actionElapsed)
            ? nativeTiming.actionElapsed
            : once ? clipTime % 1.55 : clipTime;
          handle.animate(clipTime, activeClip, { actionElapsed, distanceM: 5, hour: 12 });
        } else {
          const timing = previewTiming(handle, activeClip, clipTime, undefined, { allowPreviewGauge: false });
          const actionElapsed = /^(attack|hit_|stagger|death)/.test(activeClip)
            ? clipTime
            : timing?.actionElapsed;
          handle.animate(clipTime, activeClip, { ...timing, actionElapsed, distance: 5 });
        }
        syncPose();
        if (stabilizer && !guard('stabilize', () => (stabilizer.stabilize(activeClip, STEP_DT, clipTime), true))) stabilizer = null;
        if (softIkRig && !guard('applySoftIk', () => (softIkRig.applySoftIk(rootGroup, clipTime, activeClip, STEP_DT, 0), true))) softIkRig = null;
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
      hookFailures: [...hookFailures],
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
  const entry = await resolveCatalogEntry(deps, entryId);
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
// 9. All-Action Fine-Grained Filmstrips (N evenly spaced phases per action)
// ============================================================================

const LOWER_LIMB_BONE = /^(?:leg_.*_(?:lower|mid|foot)|foot_|hoof_|paw_|arm_.*_lower|forearm|shin|calf)/;
const LIMB_BONE = /^(?:leg_|arm_|wing_|foot_|hoof_|paw_|hand_|forearm|upperArm|thigh|shin)/;
const BODY_BONE = /^(?:pelvis|torso|chest|body|root_body|spine_0|abdomen)$/;
const HEAD_BONE = /^(?:head|skull)(?:_\d+)?$/;
const NECK_BONE = /^neck(?:_\d+)?$/;
const FACE_BONE = /^(?:head|skull|jaw|snout|muzzle|beak)(?:_\d+)?$/;
const FOOT_BONE = /(?:^|_)(?:foot|paw|hoof|pad)(?:_|$)/;
const STANCE_ACTION = /^(?:idle|walk|run|trot|gallop|graze|prowl|backstep|alert|sniff|eat|guard|forage)$/;
const LOCOMOTION_ACTION = /^(?:walk|run|trot|gallop|prowl|backstep)$/;
const CORE_ACTION = /^(?:idle|walk|run|attack|sleep|rest)$/;
const DUPLICATE_RAD_RMS = 0.025;
const DUPLICATE_M_RMS = 0.008;
const POP_WARMUP_STEPS = 15;
const AIRBORNE_ACTION = /(?:^|_)(?:fly|flap|glide|soar|hover|swim|dive|surface|bank|float|drift|jump|leap|pounce)(?:_|$)/;
const FLOATING_TOKEN = /^(?:ghost|wraith|spirit|wisp|sprite|jelly|jellyfish|butterflies|fireflies|bee|honeybee|elemental)$/;

export function clampFrameCount(n) {
  const v = Math.round(Number(n));
  if (!Number.isFinite(v)) return 8;
  return Math.max(4, Math.min(12, v));
}

function defaultActionDuration(key) {
  if (/^(?:sleep|rest)/.test(key)) return 4;
  if (/^death/.test(key)) return 1;
  if (/^(?:attack|hit_|stagger|roar|howl)/.test(key)) return 1.1;
  return 1.2;
}

/**
 * Every distinct action the showcase offers for this handle: the live preview plan
 * (primary + extra, exactly what the asset viewer lists), then any declared
 * `availableActions` / `clips` the plan did not surface. Gauge-only preview poses need
 * a posture surface and are reported but not filmed.
 */
export function listCreatureActions(handle, deps) {
  let plan = null;
  try {
    plan = deps.previewClips?.(handle, { motionProgram: deps.programV2 }) ?? null;
  } catch {
    plan = null;
  }
  const actions = [];
  const seen = new Set();
  const push = (key, meta) => {
    const k = String(key || '').trim();
    if (!k || seen.has(k)) return;
    seen.add(k);
    const durationS = Number.isFinite(meta.durationS) && meta.durationS > 0.05 ? meta.durationS : defaultActionDuration(k);
    actions.push({ key: k, ...meta, durationS });
  };
  for (const slot of ['primary', 'extra']) {
    for (const c of plan?.[slot] || []) {
      push(c.key, { label: c.label ?? null, baseClip: c.baseClip || c.key, mode: c.mode || 'loop', durationS: c.timing?.duration, slot, solver: c.solver ?? null, source: 'preview_plan' });
    }
  }
  const declared = Array.isArray(handle?.availableActions) ? handle.availableActions : Array.isArray(handle?.clips) ? handle.clips : [];
  for (const k of declared) {
    if (k === 'special' && actions.length) continue;
    push(k, { label: null, baseClip: k, mode: /^(?:attack|hit_|stagger|death|roar)/.test(k) ? 'once' : 'loop', durationS: undefined, slot: 'declared', solver: null, source: 'available_actions' });
  }
  const gaugeOnly = (plan?.gaugeOnly || []).map((c) => c.key).filter((k) => !seen.has(k));
  return { actions, gaugeOnly };
}

/** Records every transform on the raw handle tree and the hydrated group so each action starts from bind. */
function captureTransformState(...roots) {
  const records = [];
  const seen = new Set();
  const visit = (node, depth) => {
    if (!node || typeof node !== 'object' || depth > 64 || seen.has(node)) return;
    seen.add(node);
    const rec = { node };
    for (const k of ['position', 'rotation', 'scale', 'quaternion']) {
      const v = node[k];
      if (v && typeof v === 'object') rec[k] = [v.x ?? 0, v.y ?? 0, v.z ?? 0, v.w ?? 1];
    }
    records.push(rec);
    if (Array.isArray(node.children)) for (const c of node.children) visit(c, depth + 1);
  };
  for (const root of roots) visit(root, 0);
  return () => {
    for (const rec of records) {
      for (const k of ['position', 'rotation', 'scale', 'quaternion']) {
        const v = rec.node[k];
        const b = rec[k];
        if (!v || !b) continue;
        if (typeof v.set === 'function' && k === 'quaternion') v.set(b[0], b[1], b[2], b[3]);
        else if (typeof v.set === 'function') v.set(b[0], b[1], b[2]);
        else { v.x = b[0]; v.y = b[1]; v.z = b[2]; if (k === 'quaternion') v.w = b[3]; }
      }
    }
  };
}

function boundsGap(a, b) {
  if (!isBoundsValid(a) || !isBoundsValid(b)) return null;
  const dx = Math.max(0, a.minX - b.maxX, b.minX - a.maxX);
  const dy = Math.max(0, a.minY - b.maxY, b.minY - a.maxY);
  const dz = Math.max(0, a.minZ - b.maxZ, b.minZ - a.maxZ);
  return Math.hypot(dx, dy, dz);
}

function unionBoneBounds(snap, re) {
  const out = createEmptyBounds();
  const names = [];
  for (const [name, bb] of snap.boneBounds.entries()) {
    if (re.test(name) && isBoundsValid(bb)) {
      mergeBounds(out, bb);
      names.push(name);
    }
  }
  return { bounds: isBoundsValid(out) ? out : null, names };
}

function gatherBonePoints(snap, re) {
  const pts = [];
  for (const [name, list] of snap.boneProximalPts.entries()) {
    if (re.test(name)) for (let i = 0; i < list.length; i += 1) pts.push(list[i]);
  }
  return pts;
}

function describeRig(snap, joints) {
  const names = new Set([...snap.boneBounds.keys(), ...joints.keys()]);
  const legUppers = [...names].filter((n) => /^leg_(?:F|B)?[LR]_upper$/.test(n));
  return {
    boneCount: names.size,
    hasWings: [...names].some((n) => /^wing/.test(n)),
    legChainCount: legUppers.length,
    isQuadruped: names.has('leg_FL_upper') && names.has('leg_BL_upper'),
    hasArms: [...names].some((n) => /^arm_/.test(n)),
    footBoneCount: [...names].filter((n) => FOOT_BONE.test(n)).length,
    hoofBoneCount: [...names].filter((n) => /^hoof_/.test(n)).length,
  };
}

/** Sole footprint: triangles fully inside a thin band above the lowest vertex, rasterized on an XZ grid. */
function measureGroundContact(mesh) {
  const b = mesh.bounds;
  if (!isBoundsValid(b)) return null;
  const height = Math.max(1e-3, b.maxY - b.minY);
  const band = Math.max(0.012, height * 0.03);
  const cutY = b.minY + band;
  const spanX = Math.max(1e-3, b.maxX - b.minX);
  const spanZ = Math.max(1e-3, b.maxZ - b.minZ);
  const cell = Math.max(0.004, Math.max(spanX, spanZ) / 128);
  const gw = Math.ceil(spanX / cell) + 1;
  const gh = Math.ceil(spanZ / cell) + 1;
  const grid = new Uint8Array(gw * gh);
  const { pos, idx } = mesh;
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t] * 3, c1 = idx[t + 1] * 3, c2 = idx[t + 2] * 3;
    if (pos[a + 1] > cutY || pos[c1 + 1] > cutY || pos[c2 + 1] > cutY) continue;
    const x0 = Math.floor((Math.min(pos[a], pos[c1], pos[c2]) - b.minX) / cell);
    const x1 = Math.floor((Math.max(pos[a], pos[c1], pos[c2]) - b.minX) / cell);
    const z0 = Math.floor((Math.min(pos[a + 2], pos[c1 + 2], pos[c2 + 2]) - b.minZ) / cell);
    const z1 = Math.floor((Math.max(pos[a + 2], pos[c1 + 2], pos[c2 + 2]) - b.minZ) / cell);
    for (let z = Math.max(0, z0); z <= Math.min(gh - 1, z1); z += 1) {
      for (let x = Math.max(0, x0); x <= Math.min(gw - 1, x1); x += 1) grid[z * gw + x] = 1;
    }
  }
  const label = new Int32Array(gw * gh);
  const patches = [];
  let covered = 0;
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < grid.length; i += 1) {
    if (!grid[i] || label[i]) continue;
    const id = patches.length + 1;
    const stack = [i];
    label[i] = id;
    let pMinX = Infinity, pMaxX = -Infinity, pMinZ = Infinity, pMaxZ = -Infinity, cells = 0;
    while (stack.length) {
      const cur = stack.pop();
      const cx = cur % gw, cz = (cur / gw) | 0;
      cells += 1;
      pMinX = Math.min(pMinX, cx); pMaxX = Math.max(pMaxX, cx);
      pMinZ = Math.min(pMinZ, cz); pMaxZ = Math.max(pMaxZ, cz);
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const nx = cx + dx, nz = cz + dz;
          if (nx < 0 || nz < 0 || nx >= gw || nz >= gh) continue;
          const ni = nz * gw + nx;
          if (grid[ni] && !label[ni]) { label[ni] = id; stack.push(ni); }
        }
      }
    }
    covered += cells;
    minX = Math.min(minX, pMinX); maxX = Math.max(maxX, pMaxX);
    minZ = Math.min(minZ, pMinZ); maxZ = Math.max(maxZ, pMaxZ);
    patches.push({ spanXM: (pMaxX - pMinX + 1) * cell, spanZM: (pMaxZ - pMinZ + 1) * cell, areaM2: cells * cell * cell });
  }
  const widthM = patches.length ? (maxX - minX + 1) * cell : 0;
  const depthM = patches.length ? (maxZ - minZ + 1) * cell : 0;
  return {
    bandM: round4(band),
    lowestY: round4(b.minY),
    patchCount: patches.length,
    widthM: round4(widthM),
    depthM: round4(depthM),
    contactAreaM2: round4(covered * cell * cell),
    contactAreaRatio: round4((covered * cell * cell) / (spanX * spanZ)),
    minPatchSpanM: round4(patches.length ? Math.min(...patches.map((p) => Math.max(p.spanXM, p.spanZM))) : 0),
    maxPatchSpanM: round4(patches.length ? Math.max(...patches.map((p) => Math.max(p.spanXM, p.spanZM))) : 0),
  };
}

/** Rest-pose anatomy checks: head-neck seam, foot/hoof/pad footprint, distal foot width, eyes. */
export function computeAnatomyChecks(bindSnap, entry, cladeInfo, rig) {
  const b = bindSnap.mesh.bounds;
  const height = isBoundsValid(b) ? b.maxY - b.minY : 0;
  const head = unionBoneBounds(bindSnap, HEAD_BONE);
  let neck = unionBoneBounds(bindSnap, NECK_BONE);
  let neckRole = 'neck';
  if (!neck.bounds) {
    neck = unionBoneBounds(bindSnap, TORSO_BONE);
    neckRole = 'torso';
  }
  const headNeckGapM = head.bounds && neck.bounds ? boundsGap(head.bounds, neck.bounds) : null;
  const headPts = gatherBonePoints(bindSnap, HEAD_BONE);
  const neckPts = gatherBonePoints(bindSnap, neckRole === 'neck' ? NECK_BONE : TORSO_BONE);
  const headNeckVertexGapM = headPts.length && neckPts.length ? measurePointCloudMinDist(headPts, neckPts) : null;

  const contact = measureGroundContact(bindSnap.mesh);
  const distal = [];
  for (const [name, bb] of bindSnap.boneBounds.entries()) {
    const m = /^leg_((?:F|B)?[LR])_lower$/.exec(name);
    if (!m || !isBoundsValid(bb)) continue;
    const footName = [...bindSnap.boneBounds.keys()].find((n) => FOOT_BONE.test(n) && n.includes(m[1]) && n !== name);
    const fb = footName ? bindSnap.boneBounds.get(footName) : null;
    if (!fb || !isBoundsValid(fb)) continue;
    const legW = Math.max(bb.maxX - bb.minX, bb.maxZ - bb.minZ);
    const footW = Math.max(fb.maxX - fb.minX, fb.maxZ - fb.minZ);
    if (legW > 1e-4) distal.push({ chain: m[1], foot: footName, ratio: footW / legW, footHeightM: fb.maxY - fb.minY });
  }
  const distalFootWidthRatio = distal.length ? distal.reduce((s, d) => s + d.ratio, 0) / distal.length : null;
  const eyeSocketCount = Array.isArray(entry?.eyeSockets) ? entry.eyeSockets.length : 0;

  const flags = [];
  const flag = (rule, severity, detail) => flags.push({ rule, severity, detail });
  if (headNeckGapM != null && headNeckGapM > 0.012) flag('head_neck_detached', 'P0', `head bounds sit ${(headNeckGapM * 100).toFixed(1)} cm away from the ${neckRole}`);
  if (headNeckVertexGapM != null && headNeckGapM === 0 && headNeckVertexGapM > Math.max(0.05, height * 0.05)) {
    flag('head_neck_junction_pinch', 'P1', `nearest head/${neckRole} surface samples ${(headNeckVertexGapM * 100).toFixed(1)} cm apart: verify the junction seam visually`);
  }
  if (isBoundsValid(b) && b.minY > 0.02) flag('rest_pose_floating', 'P0', `rest pose floats ${(b.minY * 100).toFixed(1)} cm above y=0`);
  if (isBoundsValid(b) && b.minY < -0.03) flag('rest_pose_sunk', 'P1', `rest pose sinks ${(-b.minY * 100).toFixed(1)} cm below y=0`);
  const clade = cladeInfo?.clade;
  if (clade === 'ungulate' && rig.legChainCount >= 4 && rig.hoofBoneCount < 4) flag('ungulate_missing_hoof_bones', 'P1', `${rig.hoofBoneCount}/4 hoof bones: sculpt explicit hooves`);
  if ((clade === 'ungulate' || clade === 'pachyderm') && distalFootWidthRatio != null) {
    const min = clade === 'pachyderm' ? 0.95 : 0.8;
    if (distalFootWidthRatio < min) flag(clade === 'pachyderm' ? 'pachyderm_toothpick_feet' : 'ungulate_thin_hooves', 'P1', `distal foot/leg width ratio ${distalFootWidthRatio.toFixed(2)} < ${min}: feet read as narrow stubs`);
  }
  if (rig.isQuadruped && contact && contact.patchCount > 0 && contact.patchCount < 4) flag('quadruped_contact_patches_merged_or_missing', 'P1', `${contact.patchCount} ground contact patches in rest pose (expected 4)`);
  if (rig.legChainCount > 0 && contact && contact.patchCount === 0) flag('no_ground_contact', 'P0', 'no sole triangles at the lowest band');
  if (head.bounds && eyeSocketCount === 0 && clade !== 'amorphous') flag('missing_eye_sockets', 'P1', 'no Option B eyeSockets[] declared');

  return {
    restHeightM: round4(height),
    headBones: head.names,
    neckBones: neck.names,
    neckRole,
    headNeckGapM: headNeckGapM == null ? null : round4(headNeckGapM),
    headNeckVertexGapM: headNeckVertexGapM == null ? null : round4(headNeckVertexGapM),
    footGroundContactSpreadM: contact ? round4(Math.max(contact.widthM, contact.depthM)) : null,
    footGroundContact: contact,
    distalFootWidthRatio: distalFootWidthRatio == null ? null : round3(distalFootWidthRatio),
    distalFeet: distal.map((d) => ({ chain: d.chain, foot: d.foot, ratio: round3(d.ratio), footHeightM: round4(d.footHeightM) })),
    eyeSocketCount,
    flags,
  };
}

function trajectoryRms(a, b) {
  let sr = 0, nr = 0, sm = 0, nm = 0;
  const n = Math.min(a.frames.length, b.frames.length);
  for (let f = 0; f < n; f += 1) {
    const ra = a.frames[f].rot, rb = b.frames[f].rot;
    for (let i = 0; i < ra.length; i += 1) { const d = ra[i] - rb[i]; sr += d * d; nr += 1; }
    const pa = a.frames[f].piv, pb = b.frames[f].piv;
    for (let i = 0; i < pa.length; i += 1) { const d = pa[i] - pb[i]; sm += d * d; nm += 1; }
  }
  return { radRms: nr ? Math.sqrt(sr / nr) : 0, mRms: nm ? Math.sqrt(sm / nm) : 0 };
}

/**
 * Plays one action through the live driver from bind pose, samples N evenly spaced phases
 * (t = k/N of the action's real duration), tracks every 60 Hz step for single-step pops,
 * and returns per-frame snapshots plus per-action biomechanics telemetry.
 */
function sampleAction(ctx, action, frames) {
  const { entry, handle, rootGroup, syncPose, deps, mode, joints, jointNames, pivotNames, bindRot, bindHipBaseline, restore, heightM } = ctx;
  restore();
  rootGroup.updateMatrixWorld?.(true);
  syncPose();
  const driver = createLiveDriver(entry, handle, rootGroup, syncPose, deps, mode);
  driver.setClip(action.key);
  const meta = driver.getMeta();
  const baseClip = action.baseClip || action.key;
  const sampleSteps = [];
  for (let k = 0; k < frames; k += 1) {
    const step = Math.max(1, Math.round((k / frames) * action.durationS * STEP_HZ));
    sampleSteps.push(k > 0 ? Math.max(step, sampleSteps[k - 1] + 1) : step);
  }
  const popObjs = jointNames.map((n) => joints.get(n)).filter((o) => o?.matrixWorld?.elements);
  const popNames = jointNames.filter((n) => joints.get(n)?.matrixWorld?.elements);
  let prevPos = null;
  const stepDisp = popObjs.map(() => []);
  const readPositions = () => {
    const out = new Float64Array(popObjs.length * 3);
    for (let i = 0; i < popObjs.length; i += 1) {
      const e = popObjs[i].matrixWorld.elements;
      out[i * 3] = e[12]; out[i * 3 + 1] = e[13]; out[i * 3 + 2] = e[14];
    }
    return out;
  };

  const kneeEvents = [];
  const seenKnee = new Set();
  const out = [];
  let step = 0;
  for (let k = 0; k < frames; k += 1) {
    while (step < sampleSteps[k]) {
      driver.stepTo(STEP_DT);
      step += 1;
      const posNow = readPositions();
      if (prevPos && step > POP_WARMUP_STEPS) {
        for (let i = 0; i < popObjs.length; i += 1) {
          const dx = posNow[i * 3] - prevPos[i * 3], dy = posNow[i * 3 + 1] - prevPos[i * 3 + 1], dz = posNow[i * 3 + 2] - prevPos[i * 3 + 2];
          stepDisp[i].push({ step, d: Math.hypot(dx, dy, dz) });
        }
      }
      prevPos = posNow;
    }
    const timeS = step * STEP_DT;
    const snap = snapshotSceneState(rootGroup);
    const rot = new Float64Array(jointNames.length * 3);
    let bodyDeg = 0, limbDeg = 0, lowerFlexDeg = 0, hasLimbs = false;
    for (let i = 0; i < jointNames.length; i += 1) {
      const name = jointNames[i];
      const r = joints.get(name).rotation;
      rot[i * 3] = r.x || 0; rot[i * 3 + 1] = r.y || 0; rot[i * 3 + 2] = r.z || 0;
      const base = bindRot.get(name) || [0, 0, 0];
      const d = Math.max(Math.abs(rot[i * 3] - base[0]), Math.abs(rot[i * 3 + 1] - base[1]), Math.abs(rot[i * 3 + 2] - base[2])) * RAD2DEG;
      if (BODY_BONE.test(name)) bodyDeg = Math.max(bodyDeg, d);
      else if (LIMB_BONE.test(name) || /^(?:neck|head|tail_)/.test(name)) {
        if (LIMB_BONE.test(name)) hasLimbs = true;
        limbDeg = Math.max(limbDeg, d);
      }
      if (LOWER_LIMB_BONE.test(name)) lowerFlexDeg = Math.max(lowerFlexDeg, d);
    }
    const piv = new Float64Array(pivotNames.length * 3 + 3);
    for (let i = 0; i < pivotNames.length; i += 1) {
      const p = snap.boneWorldPivot.get(pivotNames[i]) || [0, 0, 0];
      piv[i * 3] = p[0]; piv[i * 3 + 1] = p[1]; piv[i * 3 + 2] = p[2];
    }
    const rp = rootGroup.position || { x: 0, y: 0, z: 0 };
    piv[pivotNames.length * 3] = rp.x || 0; piv[pivotNames.length * 3 + 1] = rp.y || 0; piv[pivotNames.length * 3 + 2] = rp.z || 0;

    for (const [bName, rec] of joints.entries()) {
      if (!/^leg_(?:F|B)?[LR]_lower/.test(bName)) continue;
      const expected = expectedLowerLegSign(bName, meta.topology, meta.archetype);
      if (expected == null) continue;
      const deg = (rec.rotation?.x || 0) * RAD2DEG;
      if ((expected > 0 && deg < -6) || (expected < 0 && deg > 6)) {
        const key = `${bName}:local`;
        if (!seenKnee.has(key)) { seenKnee.add(key); kneeEvents.push({ phase: round2(k / frames), timeS: round3(timeS), bone: bName, angleDeg: round2(deg), reason: 'local_knee_sign_inversion' }); }
      }
    }
    for (const ev of inspectGeometricLimbKnees(snap, baseClip, timeS, meta.topology, meta.archetype)) {
      const key = `${ev.bone}:${ev.reason}`;
      if (!seenKnee.has(key)) { seenKnee.add(key); kneeEvents.push({ phase: round2(k / frames), ...ev }); }
    }
    const hip = measureHipGapForSnapshot(snap, bindHipBaseline);
    const paw = measurePawHeights(snap);
    out.push({
      phase: k / frames,
      timeS,
      snap,
      rot,
      piv,
      route: driver.getMeta().route,
      hipGapM: hip.maxGapM,
      lowestPawY: paw.lowestPawY,
      bodyDeg,
      limbDeg,
      lowerFlexDeg,
      rigidTilt: hasLimbs && bodyDeg > 8 && limbDeg < 5,
    });
  }
  const finalMeta = driver.getMeta();
  driver.dispose();

  // Single-step spikes: a bone that jumps far in one 60 Hz step while its neighbours barely move.
  const popAbs = Math.max(0.02, heightM * 0.035);
  const popEvents = [];
  let maxStepPopM = 0;
  for (let i = 0; i < stepDisp.length; i += 1) {
    const series = stepDisp[i];
    for (let j = 0; j < series.length; j += 1) {
      const d = series[j].d;
      if (d > maxStepPopM) maxStepPopM = d;
      const prev = j > 0 ? series[j - 1].d : 0;
      const next = j + 1 < series.length ? series[j + 1].d : 0;
      if (d > popAbs && d > 3 * Math.max(prev, next, 1e-4)) {
        popEvents.push({ bone: popNames[i], timeS: round3(series[j].step * STEP_DT), jumpM: round4(d) });
      }
    }
  }
  popEvents.sort((a, b) => b.jumpM - a.jumpM);

  let maxFrameJumpM = 0;
  for (let k = 1; k < out.length; k += 1) {
    const a = out[k - 1].piv, b = out[k].piv;
    for (let i = 0; i < a.length; i += 3) {
      const d = Math.hypot(b[i] - a[i], b[i + 1] - a[i + 1], b[i + 2] - a[i + 2]);
      if (d > maxFrameJumpM) maxFrameJumpM = d;
    }
  }
  let motionRad = 0, motionM = 0;
  for (let k = 1; k < out.length; k += 1) {
    for (let i = 0; i < out[k].rot.length; i += 1) motionRad = Math.max(motionRad, Math.abs(out[k].rot[i] - out[0].rot[i]));
    for (let i = 0; i < out[k].piv.length; i += 1) motionM = Math.max(motionM, Math.abs(out[k].piv[i] - out[0].piv[i]));
  }

  // Swimmers and floating spirits have no ground contract; airborne clips may leave y=0.
  const airborne = ctx.groundExempt || AIRBORNE_ACTION.test(action.key) || AIRBORNE_ACTION.test(baseClip);
  const isStance = !ctx.hoverExempt && !airborne && (STANCE_ACTION.test(baseClip) || STANCE_ACTION.test(action.key));
  const isLocomotion = LOCOMOTION_ACTION.test(baseClip) || LOCOMOTION_ACTION.test(action.key);
  const minPawY = Math.min(...out.map((f) => f.lowestPawY));
  const maxHipGapM = Math.max(...out.map((f) => f.hipGapM));
  const maxStanceFootHoverM = isStance ? Math.max(0, ...out.map((f) => f.lowestPawY)) : 0;
  const rigidTiltFrames = out.filter((f) => f.rigidTilt).length;
  const lowerLimbFlexDeg = Math.max(...out.map((f) => f.lowerFlexDeg));
  const maxTorsoTiltDeg = Math.max(...out.map((f) => f.bodyDeg));
  const routes = [...new Set(out.map((f) => f.route))];

  const suspectFlags = [];
  if (rigidTiltFrames >= 2) suspectFlags.push('rigid_whole_body_tilt');
  if (kneeEvents.length) suspectFlags.push('knee_inversion');
  if (maxHipGapM > 0.04) suspectFlags.push('hip_socket_gap');
  if (!ctx.groundExempt && minPawY < -Math.max(0.03, heightM * 0.03)) suspectFlags.push('ground_penetration');
  if (isStance && maxStanceFootHoverM > Math.max(0.045, heightM * 0.04)) suspectFlags.push('stance_foot_hover');
  if (popEvents.length) suspectFlags.push('mid_cycle_pop');
  if (maxFrameJumpM > ctx.sizeM * 0.6) suspectFlags.push('large_frame_jump');
  if (isLocomotion && ctx.rig.legChainCount > 0 && lowerLimbFlexDeg < 8) suspectFlags.push('stiff_limbs_in_locomotion');
  if (motionRad < 0.02 && motionM < 0.005) suspectFlags.push('near_static_action');

  return {
    frames: out,
    telemetry: {
      actionName: action.key,
      label: action.label ?? null,
      baseClip,
      slot: action.slot,
      source: action.source,
      mode: action.mode,
      durationS: round3(action.durationS),
      route: routes.length === 1 ? routes[0] : routes.join('+'),
      frameCount: out.length,
      phases: out.map((f) => round2(f.phase)),
      timesS: out.map((f) => round3(f.timeS)),
      rigidTiltOnly: rigidTiltFrames >= 2,
      rigidTiltFrames,
      kneeInversionEvents: kneeEvents.length,
      kneeInversionDetails: kneeEvents.slice(0, 12),
      maxHipGapM: round4(maxHipGapM),
      minPawY: round4(minPawY),
      maxStanceFootHoverM: round4(maxStanceFootHoverM),
      maxFrameJumpM: round4(maxFrameJumpM),
      maxStepPopM: round4(maxStepPopM),
      popEvents: popEvents.slice(0, 8),
      lowerLimbFlexDeg: round2(lowerLimbFlexDeg),
      maxTorsoTiltDeg: round2(maxTorsoTiltDeg),
      motionRangeRad: round4(motionRad),
      motionRangeM: round4(motionM),
      hookFailures: finalMeta.hookFailures,
      suspectFlags,
    },
  };
}

function renderActionSheet({ entryId, label, action, telemetry, frames, bindSnap, size, ssaa, meta, cladeInfo, index, total }) {
  const sharedBounds = createEmptyBounds();
  mergeBounds(sharedBounds, bindSnap.mesh.bounds);
  for (const f of frames) mergeBounds(sharedBounds, f.snap.mesh.bounds);
  sharedBounds.minY = Math.min(sharedBounds.minY, -0.02);
  const camSide = fitCameraToBounds(sharedBounds, 90, 5, { fill: 0.8 });
  const camFront34 = fitCameraToBounds(sharedBounds, 38, 16, { fill: 0.8 });
  const raster = new FilmstripRasterizer(size, ssaa);
  const cols = frames.length;
  const gap = 3, pad = 4, headerH = 44;
  const sheetW = pad * 2 + cols * size + (cols - 1) * gap;
  const sheetH = headerH + pad * 2 + 2 * size + gap;
  const sheet = new Uint8Array(sheetW * sheetH * 4);
  fillRect(sheet, sheetW, sheetH, 0, 0, sheetW, sheetH, 22, 27, 35, 255);
  fillRect(sheet, sheetW, sheetH, 0, headerH - 1, sheetW, 1, 66, 78, 96, 255);
  const prefix = label ? `${label} | ` : '';
  drawText(sheet, sheetW, sheetH, 10, 7,
    `${prefix}${entryId} | ACTION ${index + 1}/${total}: ${action.key} | BASE:${telemetry.baseClip} | ${telemetry.mode} ${telemetry.durationS}S | ROUTE:${telemetry.route} | TOPO:${meta.topology} | CLADE:${cladeInfo.clade}`,
    1, 240, 245, 252);
  const bad = [185, 42, 42, 235], ok = [36, 128, 72, 220], warn = [190, 110, 28, 235], info = [46, 60, 82, 225];
  const t = telemetry;
  const pills = [
    { txt: `RIGID_TILT:${t.rigidTiltOnly ? 'YES' : 'NO'}`, bg: t.rigidTiltOnly ? bad : ok },
    { txt: `KNEE_INV:${t.kneeInversionEvents}`, bg: t.kneeInversionEvents ? bad : ok },
    { txt: `HIP_GAP:${(t.maxHipGapM * 100).toFixed(1)}CM`, bg: t.maxHipGapM > 0.04 ? bad : ok },
    { txt: `MIN_Y:${(t.minPawY * 100).toFixed(1)}CM`, bg: t.suspectFlags.includes('ground_penetration') ? bad : info },
    { txt: `HOVER:${(t.maxStanceFootHoverM * 100).toFixed(1)}CM`, bg: t.suspectFlags.includes('stance_foot_hover') ? warn : ok },
    { txt: `FLEX:${t.lowerLimbFlexDeg.toFixed(0)}DEG`, bg: t.suspectFlags.includes('stiff_limbs_in_locomotion') ? warn : info },
    { txt: `JUMP:${(t.maxFrameJumpM * 100).toFixed(1)}CM POP:${t.popEvents.length}`, bg: t.popEvents.length ? bad : info },
    { txt: `FLAGS:${t.suspectFlags.length ? t.suspectFlags.join(',') : 'NONE'}`, bg: t.suspectFlags.length ? warn : ok },
  ];
  let bx = 10;
  for (const p of pills) {
    drawBadge(sheet, sheetW, sheetH, bx, 22, p.txt, p.bg);
    bx += p.txt.length * 6 + 14;
  }
  const sidePanels = [];
  for (let c = 0; c < cols; c += 1) {
    const f = frames[c];
    const dstX = pad + c * (size + gap);
    const y0 = headerH + pad;
    const side = raster.renderPanel(f.snap.mesh, sharedBounds, camSide);
    blitPanel(sheet, sheetW, dstX, y0, side, size);
    sidePanels.push(Uint8Array.from(side));
    drawBadge(sheet, sheetW, sheetH, dstX + 6, y0 + 6, `SIDE | P${f.phase.toFixed(2)} | ${f.timeS.toFixed(2)}S`);
    const sideIssue = f.lowestPawY < -Math.max(0.03, telemetry._heightM * 0.03) || f.rigidTilt;
    drawBadge(sheet, sheetW, sheetH, dstX + 6, y0 + size - 19,
      `FLEX:${f.lowerFlexDeg.toFixed(0)} TILT:${f.bodyDeg.toFixed(0)} Y:${(f.lowestPawY * 100).toFixed(1)}CM`,
      sideIssue ? [155, 36, 36, 210] : [20, 28, 38, 195]);
    const y1 = headerH + pad + size + gap;
    const front = raster.renderPanel(f.snap.mesh, sharedBounds, camFront34);
    blitPanel(sheet, sheetW, dstX, y1, front, size);
    drawBadge(sheet, sheetW, sheetH, dstX + 6, y1 + 6, `3/4 | P${f.phase.toFixed(2)}`);
    drawBadge(sheet, sheetW, sheetH, dstX + 6, y1 + size - 19,
      `HIP:${(f.hipGapM * 100).toFixed(1)}CM LIMB:${f.limbDeg.toFixed(0)}`,
      f.hipGapM > 0.04 ? [155, 36, 36, 210] : [20, 28, 38, 195]);
  }
  return { png: encodePngRgba(sheetW, sheetH, sheet), width: sheetW, height: sheetH, sidePanels };
}

function renderContactOverview({ entryId, rows, size, frames }) {
  const gap = 2, pad = 4, headerH = 22, labelW = 4;
  const sheetW = pad * 2 + labelW + frames * size + (frames - 1) * gap;
  const sheetH = headerH + pad * 2 + rows.length * size + (rows.length - 1) * gap;
  const sheet = new Uint8Array(sheetW * sheetH * 4);
  fillRect(sheet, sheetW, sheetH, 0, 0, sheetW, sheetH, 22, 27, 35, 255);
  drawText(sheet, sheetW, sheetH, 8, 7, `${entryId} | CONTACT OVERVIEW | SIDE (+X) | ${rows.length} ACTIONS X ${frames} PHASES`, 1, 240, 245, 252);
  rows.forEach((row, r) => {
    const y = headerH + pad + r * (size + gap);
    row.panels.forEach((panel, c) => {
      const x = pad + labelW + c * (size + gap);
      blitPanel(sheet, sheetW, x, y, panel, size);
      if (c === 0) drawBadge(sheet, sheetW, sheetH, x + 3, y + 3, row.key);
    });
  });
  return encodePngRgba(sheetW, sheetH, sheet);
}

function downscalePanel(panel, size, factor) {
  const out = Math.floor(size / factor);
  const buf = new Uint8Array(out * out * 4);
  for (let y = 0; y < out; y += 1) {
    for (let x = 0; x < out; x += 1) {
      let r = 0, g = 0, b = 0, n = 0;
      for (let dy = 0; dy < factor; dy += 1) {
        for (let dx = 0; dx < factor; dx += 1) {
          const o = ((y * factor + dy) * size + (x * factor + dx)) * 4;
          r += panel[o]; g += panel[o + 1]; b += panel[o + 2]; n += 1;
        }
      }
      const d = (y * out + x) * 4;
      buf[d] = r / n; buf[d + 1] = g / n; buf[d + 2] = b / n; buf[d + 3] = 255;
    }
  }
  return { buf, size: out };
}

// ============================================================================
// 10. Rest-Pose Anatomy Close-Up Sheet (2 x 3 zoomed crops)
// ============================================================================

function expandBoundsBy(b, frac, minPad = 0.01) {
  const px = Math.max(minPad, (b.maxX - b.minX) * frac);
  const py = Math.max(minPad, (b.maxY - b.minY) * frac);
  const pz = Math.max(minPad, (b.maxZ - b.minZ) * frac);
  return { minX: b.minX - px, maxX: b.maxX + px, minY: b.minY - py, maxY: b.maxY + py, minZ: b.minZ - pz, maxZ: b.maxZ + pz };
}

export function renderAnatomyCloseups({ entryId, bindSnap, anatomy, size = 360, ssaa = 2, label = null }) {
  const full = { ...bindSnap.mesh.bounds };
  const H = Math.max(0.05, full.maxY - full.minY);
  const D = Math.max(0.05, full.maxZ - full.minZ);
  const headNeck = unionBoneBounds(bindSnap, /^(?:head|skull|neck|jaw)(?:_\d+)?$/).bounds
    ?? { ...full, minY: full.minY + H * 0.6, minZ: full.maxZ - D * 0.4 };
  const face = unionBoneBounds(bindSnap, FACE_BONE).bounds
    ?? { ...full, minY: full.minY + H * 0.7, minZ: full.maxZ - D * 0.25 };
  const feet = { ...full, minY: Math.min(full.minY, 0), maxY: full.minY + H * 0.35 };
  const shared = { ...full, minY: Math.min(full.minY, -0.02) };
  const crop = (b, frac) => expandBoundsBy(b, frac, 0.015);
  const shots = [
    { title: 'WHOLE BODY SIDE (+X)', cam: fitCameraToBounds(shared, 90, 4, { fill: 0.82 }), ruler: true },
    { title: 'HEAD + NECK SIDE (+X)', cam: fitCameraToBounds(crop(headNeck, 0.18), 90, 4, { fill: 0.9, includeGround: false }) },
    { title: 'HEAD + NECK FRONT 3/4', cam: fitCameraToBounds(crop(headNeck, 0.18), 38, 12, { fill: 0.9, includeGround: false }) },
    { title: 'FEET / HOOVES / PADS SIDE (+X) @ Y=0', cam: fitCameraToBounds(crop(feet, 0.06), 90, 6, { fill: 0.92, includeGround: false }) },
    { title: 'FEET / HOOVES / PADS FRONT 3/4 @ Y=0', cam: fitCameraToBounds(crop(feet, 0.06), 38, 18, { fill: 0.92, includeGround: false }) },
    { title: 'FACE / EYES FRONT (+Z)', cam: fitCameraToBounds(crop(face, 0.12), 0, 3, { fill: 0.9, includeGround: false }) },
  ];
  const raster = new FilmstripRasterizer(size, ssaa);
  const cols = 3, gap = 4, pad = 6, headerH = 44;
  const sheetW = pad * 2 + cols * size + (cols - 1) * gap;
  const sheetH = headerH + pad * 2 + 2 * size + gap;
  const sheet = new Uint8Array(sheetW * sheetH * 4);
  fillRect(sheet, sheetW, sheetH, 0, 0, sheetW, sheetH, 22, 27, 35, 255);
  const prefix = label ? `${label} | ` : '';
  drawText(sheet, sheetW, sheetH, 10, 7, `${prefix}${entryId} | REST POSE T=0 ANATOMY CLOSE-UPS | H:${H.toFixed(2)}M`, 1, 240, 245, 252);
  const c = anatomy.footGroundContact;
  const pills = [
    { txt: `HEAD-NECK GAP:${anatomy.headNeckGapM == null ? 'N/A' : `${(anatomy.headNeckGapM * 100).toFixed(1)}CM`}`, bad: anatomy.flags.some((f) => f.rule === 'head_neck_detached') },
    { txt: `CONTACT PATCHES:${c?.patchCount ?? 0} SPREAD:${((anatomy.footGroundContactSpreadM ?? 0) * 100).toFixed(0)}CM`, bad: anatomy.flags.some((f) => /contact|toothpick|thin_hooves|missing_hoof/.test(f.rule)) },
    { txt: `FOOT/LEG W:${anatomy.distalFootWidthRatio == null ? 'N/A' : anatomy.distalFootWidthRatio.toFixed(2)}`, bad: anatomy.flags.some((f) => /toothpick|thin_hooves/.test(f.rule)) },
    { txt: `EYE SOCKETS:${anatomy.eyeSocketCount}`, bad: anatomy.flags.some((f) => f.rule === 'missing_eye_sockets') },
    { txt: `FLAGS:${anatomy.flags.length ? anatomy.flags.map((f) => f.rule).join(',') : 'NONE'}`, bad: anatomy.flags.length > 0 },
  ];
  let bx = 10;
  for (const p of pills) {
    drawBadge(sheet, sheetW, sheetH, bx, 22, p.txt, p.bad ? [185, 42, 42, 235] : [36, 128, 72, 220]);
    bx += p.txt.length * 6 + 14;
  }
  shots.forEach((shot, i) => {
    const x = pad + (i % cols) * (size + gap);
    const y = headerH + pad + Math.floor(i / cols) * (size + gap);
    const panel = raster.renderPanel(bindSnap.mesh, shared, shot.cam);
    blitPanel(sheet, sheetW, x, y, panel, size);
    drawBadge(sheet, sheetW, sheetH, x + 6, y + 6, shot.title);
    if (shot.ruler) {
      const step = H <= 0.6 ? 0.1 : H <= 2.5 ? 0.25 : 0.5;
      const zRuler = full.minZ - D * 0.06;
      const xMid = (full.minX + full.maxX) * 0.5;
      for (let m = 0; m <= H + 1e-6; m += step) {
        const p = projectToPanel(shot.cam, size, xMid, m, zRuler);
        if (!p) continue;
        const py = Math.round(y + p[1]);
        const px = Math.round(x + p[0]);
        drawLine(sheet, sheetW, sheetH, Math.max(x, px - 10), py, Math.min(x + size - 2, px + 6), py, 214, 120, 20, 255);
        drawBadge(sheet, sheetW, sheetH, Math.min(x + size - 50, px + 8), py - 6, `${m.toFixed(2)}M`, [20, 26, 36, 215], [250, 220, 120]);
      }
    }
  });
  return { png: encodePngRgba(sheetW, sheetH, sheet), width: sheetW, height: sheetH };
}

function decidePriority(perAction, duplicates, mismatches, anatomy, heightM) {
  const p0 = [];
  const p1 = [];
  for (const a of perAction) {
    const f = new Set(a.suspectFlags);
    const loco = LOCOMOTION_ACTION.test(a.baseClip) || LOCOMOTION_ACTION.test(a.actionName);
    const stance = STANCE_ACTION.test(a.baseClip) || STANCE_ACTION.test(a.actionName);
    if (f.has('knee_inversion') && stance) p0.push(`${a.actionName}: knee inversion in stance/locomotion`);
    else if (f.has('knee_inversion')) p1.push(`${a.actionName}: knee inversion`);
    if (f.has('hip_socket_gap')) p0.push(`${a.actionName}: hip socket gap ${(a.maxHipGapM * 100).toFixed(1)} cm`);
    if (f.has('rigid_whole_body_tilt')) (loco ? p0 : p1).push(`${a.actionName}: whole-body rigid tilt instead of limb flexion`);
    if (f.has('ground_penetration')) (a.minPawY < -Math.max(0.05, heightM * 0.05) ? p0 : p1).push(`${a.actionName}: feet ${(a.minPawY * -100).toFixed(1)} cm below y=0`);
    if (f.has('stance_foot_hover')) (a.maxStanceFootHoverM > Math.max(0.06, heightM * 0.06) ? p0 : p1).push(`${a.actionName}: stance feet hover ${(a.maxStanceFootHoverM * 100).toFixed(1)} cm`);
    if (f.has('mid_cycle_pop')) p0.push(`${a.actionName}: single-step pop ${(a.popEvents[0]?.jumpM * 100).toFixed(1)} cm on ${a.popEvents[0]?.bone}`);
    if (f.has('large_frame_jump')) p1.push(`${a.actionName}: frame-to-frame jump ${(a.maxFrameJumpM * 100).toFixed(0)} cm`);
    if (f.has('stiff_limbs_in_locomotion')) p1.push(`${a.actionName}: lower limbs flex only ${a.lowerLimbFlexDeg.toFixed(0)} deg`);
    if (f.has('near_static_action') && a.actionName !== 'idle') p1.push(`${a.actionName}: near-static (no visible motion)`);
  }
  for (const d of duplicates) {
    (CORE_ACTION.test(d.a) && CORE_ACTION.test(d.b) ? p0 : p1).push(`duplicate clips ${d.a} = ${d.b}`);
  }
  for (const m of mismatches) (m.severity === 'P0' ? p0 : p1).push(`species mismatch ${m.rule}${m.action ? ` (${m.action})` : ''}`);
  for (const f of anatomy.flags) (f.severity === 'P0' ? p0 : p1).push(`anatomy ${f.rule}`);
  return {
    overallAuditPriority: p0.length ? 'P0_CRITICAL' : p1.length ? 'P1_POLISH' : 'VERIFY_VISUALLY',
    priorityReasons: { P0: p0, P1: p1 },
  };
}

/**
 * Fine-grained QA for one creature: every declared action sampled at N phases through the
 * live runtime (one PNG per action), optional contact overview, rest-pose anatomy close-ups,
 * and a summary.json with per-action, cross-action and anatomy telemetry.
 */
export async function renderCreatureAllActions(options) {
  const tStart = performance.now();
  const entryId = options.entry;
  const frames = clampFrameCount(options.frames ?? 8);
  const size = Math.max(128, Math.min(512, Number(options.size ?? 200) | 0));
  const ssaa = Math.max(1, Math.min(2, Number(options.ssaa ?? (size <= 280 ? 2 : 1)) | 0));
  const mode = options.mode || 'live';
  const lodLevel = Math.max(0, Math.min(2, Number(options.lod ?? 1) | 0));
  const outDir = options.outDir ? path.resolve(options.outDir) : null;
  const wantActions = options.allActions !== false;
  const wantAnatomy = Boolean(options.anatomyCloseups);
  if (outDir) fs.mkdirSync(outDir, { recursive: true });

  const deps = await getSharedDeps();
  const entry = await resolveCatalogEntry(deps, entryId);
  if (!entry) throw new Error(`Catalog entry not found: ${entryId}`);
  const handle = entry.buildVisual({ id: entryId, lodLevel });
  if (!handle?.object3D) throw new Error(`Entry ${entryId} did not return a renderable handle.object3D`);
  const { rootGroup, syncPose } = hydrateThreeSceneGroup(handle.object3D, deps.THREE);
  rootGroup.updateMatrixWorld(true);
  const restore = captureTransformState(handle.object3D, rootGroup);
  const bindSnap = snapshotSceneState(rootGroup);
  const bindHipBaseline = captureBindHipBaseline(bindSnap);
  const joints = collectRigJoints(rootGroup, handle);
  const jointNames = [...joints.keys()].sort();
  const bindRot = new Map(jointNames.map((n) => {
    const r = joints.get(n).rotation;
    return [n, [r.x || 0, r.y || 0, r.z || 0]];
  }));
  const pivotNames = [...bindSnap.boneWorldPivot.keys()].sort();
  const bb0 = bindSnap.mesh.bounds;
  const heightM = isBoundsValid(bb0) ? Math.max(0.05, bb0.maxY - bb0.minY) : 1;
  const sizeM = isBoundsValid(bb0) ? Math.max(heightM, bb0.maxX - bb0.minX, bb0.maxZ - bb0.minZ) : 1;
  const rig = describeRig(bindSnap, joints);
  const probe = createLiveDriver(entry, handle, rootGroup, syncPose, deps, mode);
  const meta = probe.getMeta();
  probe.dispose();
  const cladeInfo = classifyCreatureClade({
    id: entryId,
    tags: [...(entry.tags || []), entry.creatureFamily].filter(Boolean),
    archetype: meta.archetype || meta.topology,
  });
  const { actions, gaugeOnly } = listCreatureActions(handle, deps);
  const idTokens = entryId.toLowerCase().split('_');
  const floats = idTokens.some((t) => FLOATING_TOKEN.test(t));
  const ctx = {
    entry, handle, rootGroup, syncPose, deps, mode, joints, jointNames, pivotNames, bindRot, bindHipBaseline, restore, heightM, sizeM, rig,
    groundExempt: cladeInfo.clade === 'aquatic' || floats,
    hoverExempt: floats || cladeInfo.clade === 'aquatic',
  };

  const perAction = [];
  const trajectories = [];
  const outputs = { actionPngs: [], overviewPng: null, anatomyPng: null, summaryJson: null };
  const overviewRows = [];
  const wantOverview = wantActions && actions.length > 0 && actions.length <= 6;
  if (wantActions) {
    for (let i = 0; i < actions.length; i += 1) {
      const action = actions[i];
      const { frames: sampled, telemetry } = sampleAction(ctx, action, frames);
      telemetry.index = i;
      trajectories.push({ key: action.key, frames: sampled.map((f) => ({ rot: f.rot, piv: f.piv })) });
      if (outDir) {
        const fileName = `action_${String(i).padStart(2, '0')}_${action.key.replace(/[^a-zA-Z0-9_-]+/g, '_')}.png`;
        const sheet = renderActionSheet({ entryId, label: options.label, action, telemetry: { ...telemetry, _heightM: heightM }, frames: sampled, bindSnap, size, ssaa, meta, cladeInfo, index: i, total: actions.length });
        const abs = path.join(outDir, fileName);
        fs.writeFileSync(abs, sheet.png);
        telemetry.png = abs;
        telemetry.pngBytes = sheet.png.byteLength;
        outputs.actionPngs.push(abs);
        if (wantOverview) {
          overviewRows.push({ key: action.key, panels: sheet.sidePanels.map((p) => downscalePanel(p, size, 2).buf) });
        }
      }
      perAction.push(telemetry);
    }
  }
  restore();
  rootGroup.updateMatrixWorld(true);

  const duplicateActionPairs = [];
  for (let i = 0; i < trajectories.length; i += 1) {
    for (let j = i + 1; j < trajectories.length; j += 1) {
      const { radRms, mRms } = trajectoryRms(trajectories[i], trajectories[j]);
      if (radRms < DUPLICATE_RAD_RMS && mRms < DUPLICATE_M_RMS) {
        duplicateActionPairs.push({ a: trajectories[i].key, b: trajectories[j].key, radRms: round4(radRms), mRms: round4(mRms) });
      }
    }
  }
  const speciesActionMismatchFlags = detectSpeciesActionMismatches(actions.map((a) => a.key), cladeInfo, {
    ...rig,
    idTokens,
  });
  for (const m of speciesActionMismatchFlags) {
    const pa = perAction.find((a) => a.actionName.toLowerCase() === m.action);
    if (pa) pa.suspectFlags.push(`species_mismatch:${m.rule}`);
  }
  const anatomyChecks = computeAnatomyChecks(bindSnap, entry, cladeInfo, rig);
  const { overallAuditPriority, priorityReasons } = decidePriority(perAction, duplicateActionPairs, speciesActionMismatchFlags, anatomyChecks, heightM);
  anatomyChecks.overallAuditPriority = overallAuditPriority;

  if (outDir && wantOverview && overviewRows.length) {
    const half = Math.floor(size / 2);
    const png = renderContactOverview({ entryId, rows: overviewRows, size: half, frames });
    outputs.overviewPng = path.join(outDir, 'contact_overview.png');
    fs.writeFileSync(outputs.overviewPng, png);
  }
  if (wantAnatomy) {
    const anatomyOut = options.anatomyOut ? path.resolve(options.anatomyOut) : outDir ? path.join(outDir, 'anatomy_closeups.png') : null;
    if (anatomyOut) {
      const sheet = renderAnatomyCloseups({ entryId, bindSnap, anatomy: anatomyChecks, size: options.anatomySize ?? 360, ssaa: 2, label: options.label });
      fs.mkdirSync(path.dirname(anatomyOut), { recursive: true });
      fs.writeFileSync(anatomyOut, sheet.png);
      outputs.anatomyPng = anatomyOut;
    }
  }
  handle.dispose?.();

  const summary = {
    schema: 'creature_all_action_qa.v1',
    entryId,
    category: entry.category ?? null,
    mode,
    lodLevel,
    frames,
    panelSize: size,
    topology: meta.topology,
    archetype: meta.archetype,
    preset: meta.preset,
    stageV2Loaded: meta.stageV2Loaded,
    clade: { group: cladeInfo.group, clade: cladeInfo.clade, token: cladeInfo.token, source: cladeInfo.source },
    rig,
    groundContract: ctx.groundExempt ? 'exempt_swimmer_or_floater' : 'y0_ground',
    actionCount: actions.length,
    actions: actions.map((a) => ({ key: a.key, baseClip: a.baseClip, slot: a.slot, mode: a.mode, durationS: round3(a.durationS), source: a.source })),
    skippedGaugeOnly: gaugeOnly,
    perAction: perAction.map(({ _heightM, ...rest }) => rest),
    duplicateActionPairs,
    speciesActionMismatchFlags,
    anatomyChecks,
    overallAuditPriority,
    priorityReasons,
    anomalies: {
      kneeInversionCount: perAction.reduce((s, a) => s + a.kneeInversionEvents, 0),
      maxHipGapM: round4(Math.max(0, ...perAction.map((a) => a.maxHipGapM))),
      minPawY: round4(perAction.length ? Math.min(...perAction.map((a) => a.minPawY)) : 0),
      maxStanceFootHoverM: round4(Math.max(0, ...perAction.map((a) => a.maxStanceFootHoverM))),
      rigidTiltOnly: perAction.some((a) => a.rigidTiltOnly),
      rigidTiltActions: perAction.filter((a) => a.rigidTiltOnly).map((a) => a.actionName),
      maxFrameJumpM: round4(Math.max(0, ...perAction.map((a) => a.maxFrameJumpM))),
      popActions: perAction.filter((a) => a.popEvents.length).map((a) => a.actionName),
    },
    outputs,
    totalMs: round2(performance.now() - tStart),
  };
  const jsonOut = options.jsonOut ? path.resolve(options.jsonOut) : outDir ? path.join(outDir, 'summary.json') : null;
  if (jsonOut) {
    summary.outputs.summaryJson = jsonOut;
    fs.mkdirSync(path.dirname(jsonOut), { recursive: true });
    fs.writeFileSync(jsonOut, JSON.stringify(summary, null, 2));
  }
  return summary;
}

// ============================================================================
// 11. CLI Entrypoint
// ============================================================================

function parseCliArgs(argv) {
  const args = {
    entries: [],
    out: null,
    outDir: null,
    jsonOut: null,
    mode: 'live',
    size: null,
    lod: 1,
    ssaa: null,
    label: null,
    prefix: '',
    json: false,
    help: false,
    allActions: false,
    frames: 8,
    anatomyCloseups: false,
    anatomyOut: null,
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
    else if (tok === '--all-actions') args.allActions = true;
    else if (tok === '--frames') args.frames = clampFrameCount(argv[++i]);
    else if (tok === '--anatomy-closeups') args.anatomyCloseups = true;
    else if (tok === '--anatomy-out') { args.anatomyOut = argv[++i] || null; args.anatomyCloseups = true; }
    else throw new Error(`Unknown CLI argument: ${tok}`);
  }
  return args;
}

function printAllActionsLine(res) {
  const flagged = res.perAction.filter((a) => a.suspectFlags.length).map((a) => `${a.actionName}[${a.suspectFlags.join(',')}]`);
  console.log(
    `[filmstrip:all-actions] ${res.entryId} (${res.topology}/${res.clade.clade}) actions=${res.actionCount} frames=${res.frames} ` +
    `priority=${res.overallAuditPriority} dup=${res.duplicateActionPairs.length} mismatch=${res.speciesActionMismatchFlags.length} ` +
    `anatomyFlags=${res.anatomyChecks.flags.length} (${res.totalMs}ms)` +
    (flagged.length ? `\n  suspect: ${flagged.join(' ')}` : '') +
    (res.outputs.summaryJson ? `\n  summary: ${res.outputs.summaryJson}` : '')
  );
}

async function main() {
  const args = parseCliArgs(process.argv.slice(2));
  if (args.help || args.entries.length === 0) {
    console.log([
      'Headless CPU Animated Multi-Frame Creature Motion Filmstrip Renderer',
      'Usage:',
      '  node scripts/engineering/render-creature-motion-filmstrip.mjs --entry <id> --out <out.png> [--json-out <out.json>] [options]',
      '  node scripts/engineering/render-creature-motion-filmstrip.mjs --entry <id1> --entry <id2> --out-dir <dir> [--prefix before_] [options]',
      '  node scripts/engineering/render-creature-motion-filmstrip.mjs --entry <id> --all-actions [--frames 8] [--anatomy-closeups] --out-dir <dir>',
      'Options:',
      '  --mode <live|v2|legacy>   Motion runtime mode (default: live)',
      '  --size <px>               Per-frame panel size (default: 240; 200 with --all-actions)',
      '  --lod <0|1|2>             LOD level (default: 1)',
      '  --ssaa <1|2>              Supersampling factor (default: 2)',
      '  --label "<text>"          Header prefix label',
      '  --prefix "<text>"         Filename prefix when using --out-dir (6-frame mode)',
      '  --json                    Print JSON report to stdout',
      'Fine-grained QA:',
      '  --all-actions             One PNG per declared action (action_<index>_<name>.png) + summary.json in --out-dir',
      '  --frames <N>              Evenly spaced phases per action (default 8, clamped 4..12)',
      '  --anatomy-closeups        Rest-pose 2x3 zoomed sheet (anatomy_closeups.png in --out-dir)',
      '  --anatomy-out <png>       Explicit anatomy close-up path (implies --anatomy-closeups)',
      '  --json-out <json>         Summary path (defaults to <out-dir>/summary.json with --all-actions)',
    ].join('\n'));
    return;
  }

  const fineGrained = args.allActions || args.anatomyCloseups;
  if (fineGrained && !args.outDir && !args.anatomyOut && !args.jsonOut) {
    throw new Error('--all-actions / --anatomy-closeups need --out-dir (or --anatomy-out / --json-out)');
  }

  const results = [];
  for (const entryId of args.entries) {
    if (fineGrained) {
      const multi = args.entries.length > 1;
      const entryDir = args.outDir ? (multi ? path.join(args.outDir, entryId) : args.outDir) : null;
      const res = await renderCreatureAllActions({
        entry: entryId,
        outDir: entryDir,
        jsonOut: multi ? null : args.jsonOut,
        anatomyOut: multi ? null : args.anatomyOut,
        allActions: args.allActions,
        anatomyCloseups: args.anatomyCloseups,
        frames: args.frames,
        mode: args.mode,
        size: args.size ?? 200,
        lod: args.lod,
        ssaa: args.ssaa ?? undefined,
        label: args.label,
      });
      results.push(res);
      if (!args.json) printAllActionsLine(res);
      if (!args.out) continue;
    }
    const outPath = args.outDir && !fineGrained
      ? path.join(args.outDir, `${args.prefix}${entryId}.png`)
      : args.out;
    const jsonOutPath = args.outDir && !fineGrained
      ? path.join(args.outDir, `${args.prefix}${entryId}.json`)
      : fineGrained ? null : args.jsonOut;
    const res = await renderCreatureMotionFilmstrip({
      entry: entryId,
      out: outPath,
      jsonOut: jsonOutPath,
      mode: args.mode,
      size: args.size ?? 240,
      lod: args.lod,
      ssaa: args.ssaa ?? 2,
      label: args.label,
    });
    if (!fineGrained) results.push(res);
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
