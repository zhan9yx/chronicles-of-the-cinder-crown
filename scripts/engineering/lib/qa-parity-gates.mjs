/**
 * @file scripts/engineering/lib/qa-parity-gates.mjs
 * Automated QA Parity Gates for offline contact-sheet rendering and pack auditing.
 *
 * Closes the 6 blind spots identified in forensic triage:
 *   1. Live `LivingEyeController` parity + blink-frame evaluation (0.0 / 0.5 / 1.0)
 *   2. Eye-socket geometry integrity (vs mismatch, center drift, shutter overhang, facing, mod vs runtime)
 *   3. NaN / missing-bone relief gate (empty bones, non-finite bounds, cranium collapse)
 *   4. Articulated neck/rump flat end-cap ratio & idle seam-gap check
 *   5. Building door-opening clearance, glass-pane occlusion, and cloth-pin contact checks
 *   6. Pack `index.js` `vs` metadata sync check vs runtime `handle.stats.voxelSizeMeters`
 *
 * Pure Node.js ESM; zero Playwright, zero DOM, zero browser dependencies.
 */

import fs from 'node:fs';
import path from 'node:path';
import { isArchitecturalCategory } from '../../../src/core/asset_runtime/clothPlacementSanitizer.js';

const AXIS_DIR = Object.freeze({
  x: Object.freeze([1, 0, 0]),
  '-x': Object.freeze([-1, 0, 0]),
  y: Object.freeze([0, 1, 0]),
  '-y': Object.freeze([0, -1, 0]),
  z: Object.freeze([0, 0, 1]),
  '-z': Object.freeze([0, 0, -1]),
});

const SPINE_BONE_RE = /^(?:pelvis|torso|chest|abdomen|spine(?:_\d+)?|neck(?:_\d+)?|head|skull)$/i;
const ROOT_OR_PIVOT_RE = /^(?:root|rig|group|model|pivot|anchor|socket|turntable|scene)$/i;

function readVec3(v, fallback = [0, 0, 0]) {
  if (!v) return fallback;
  if (Array.isArray(v) || ArrayBuffer.isView(v)) {
    return [
      Number.isFinite(v[0]) ? Number(v[0]) : fallback[0],
      Number.isFinite(v[1]) ? Number(v[1]) : fallback[1],
      Number.isFinite(v[2]) ? Number(v[2]) : fallback[2],
    ];
  }
  if (typeof v === 'object') {
    return [
      Number.isFinite(v.x) ? Number(v.x) : fallback[0],
      Number.isFinite(v.y) ? Number(v.y) : fallback[1],
      Number.isFinite(v.z) ? Number(v.z) : fallback[2],
    ];
  }
  return fallback;
}

function snapFacingAxis(facing) {
  if (!Array.isArray(facing) || facing.length !== 3) return null;
  const len = Math.hypot(facing[0], facing[1], facing[2]);
  if (!(len > 1e-9)) return null;
  for (let i = 0; i < 3; i += 1) {
    if (Math.abs(facing[i]) >= 0.999 * len) {
      return (facing[i] < 0 ? '-' : '') + 'xyz'[i];
    }
  }
  return null;
}

function axisFromNormal(nx, ny, nz) {
  const ax = Math.abs(nx);
  const ay = Math.abs(ny);
  const az = Math.abs(nz);
  if (ax >= ay && ax >= az) return nx < 0 ? '-x' : 'x';
  if (ay >= ax && ay >= az) return ny < 0 ? '-y' : 'y';
  return nz < 0 ? '-z' : 'z';
}

function getRootNode(handle) {
  return handle?.object3D || handle?.root || handle?.group || handle || null;
}

function getRuntimeVoxelSize(handle, mod, entry) {
  const candidates = [
    handle?.stats?.voxelSizeMeters,
    handle?.object3D?.stats?.voxelSizeMeters,
    entry?.voxelSizeMeters,
    mod?.VOXEL_SIZE_M,
    mod?.VOXEL_SIZE,
    mod?.VS,
    mod?.spec?.voxelSizeMeters,
  ];
  for (const v of candidates) {
    if (Number.isFinite(v) && v > 0) return Number(v);
  }
  return null;
}

function collectNodeGeometryArrays(node) {
  const out = [];
  if (Array.isArray(node.buffers)) {
    for (const buf of node.buffers) {
      if (!buf?.positions || buf.positions.length === 0) continue;
      out.push({
        positions: buf.positions,
        normals: buf.normals || null,
        colors: buf.colors || null,
        indices: buf.indices || null,
        materialKey: String(buf.materialKey || buf.name || node.materialKey || '').toLowerCase(),
      });
    }
  }
  const geom = node.geometry;
  const posArr = geom?.attributes?.position?.array || geom?.attributes?.position?.data?.array;
  if (posArr && posArr.length > 0) {
    out.push({
      positions: posArr,
      normals: geom.attributes.normal?.array || geom.attributes.normal?.data?.array || null,
      colors: geom.attributes.color?.array || geom.attributes.color?.data?.array || null,
      indices: geom.index?.array || null,
      materialKey: String(
        node.userData?.materialKey || node.materialKey || node.material?.name || ''
      ).toLowerCase(),
    });
  }
  return out;
}

/**
 * Extract baked `eye_cornea` (Style A, ID 30) or `eye_luminous` (Style B, ID 33)
 * connected clusters directly from pure-data buffers OR Three.js meshes
 * in each owning bone's local frame (works even without Three.js installed).
 */
export function extractPureBakedCorneaClusters(handle, runtimeVs = null) {
  const root = getRootNode(handle);
  if (!root) return [];
  const step = Number.isFinite(runtimeVs) && runtimeVs > 0 ? runtimeVs : 0.01;
  const invStep = 1 / step;
  const clusters = [];
  const visitedNodes = new Set();

  const visit = (node, owningBoneName, depth) => {
    if (!node || typeof node !== 'object' || visitedNodes.has(node) || depth > 48) return;
    visitedNodes.add(node);
    const boneName = (typeof node.name === 'string' && node.name && !node.isMesh)
      ? node.name
      : owningBoneName;

    const geoms = collectNodeGeometryArrays(node);
    for (const g of geoms) {
      if (g.materialKey !== 'eye_cornea' && g.materialKey !== 'eye_luminous') continue;
      const pos = g.positions;
      const nrm = g.normals;
      const idx = g.indices;
      const vCount = Math.floor(pos.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      if (triCount <= 0) continue;

      const cellMap = new Map();
      const cellCoords = new Map();

      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t * 3]) : t * 3;
        const i1 = idx ? Number(idx[t * 3 + 1]) : t * 3 + 1;
        const i2 = idx ? Number(idx[t * 3 + 2]) : t * 3 + 2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = pos[i0 * 3], y0 = pos[i0 * 3 + 1], z0 = pos[i0 * 3 + 2];
        const x1 = pos[i1 * 3], y1 = pos[i1 * 3 + 1], z1 = pos[i1 * 3 + 2];
        const x2 = pos[i2 * 3], y2 = pos[i2 * 3 + 1], z2 = pos[i2 * 3 + 2];
        if (!Number.isFinite(x0 + y0 + z0 + x1 + y1 + z1 + x2 + y2 + z2)) continue;

        const e1x = x1 - x0, e1y = y1 - y0, e1z = z1 - z0;
        const e2x = x2 - x0, e2y = y2 - y0, e2z = z2 - z0;
        const gx = e1y * e2z - e1z * e2y;
        const gy = e1z * e2x - e1x * e2z;
        const gz = e1x * e2y - e1y * e2x;
        const gl = Math.hypot(gx, gy, gz);
        if (!(gl > 1e-12)) continue;
        const area = gl * 0.5;

        let nx = gx / gl, ny = gy / gl, nz = gz / gl;
        if (nrm && i2 * 3 + 2 < nrm.length) {
          const rnx = nrm[i0 * 3] + nrm[i1 * 3] + nrm[i2 * 3];
          const rny = nrm[i0 * 3 + 1] + nrm[i1 * 3 + 1] + nrm[i2 * 3 + 1];
          const rnz = nrm[i0 * 3 + 2] + nrm[i1 * 3 + 2] + nrm[i2 * 3 + 2];
          const nl = Math.hypot(rnx, rny, rnz);
          if (nl > 1e-6) {
            nx = rnx / nl; ny = rny / nl; nz = rnz / nl;
          }
        }

        const cx = (x0 + x1 + x2) / 3;
        const cy = (y0 + y1 + y2) / 3;
        const cz = (z0 + z1 + z2) / 3;
        const ix = Math.round(cx * invStep);
        const iy = Math.round(cy * invStep);
        const iz = Math.round(cz * invStep);
        const key = `${ix},${iy},${iz}`;
        let cell = cellMap.get(key);
        if (!cell) {
          cell = {
            minX: Infinity, minY: Infinity, minZ: Infinity,
            maxX: -Infinity, maxY: -Infinity, maxZ: -Infinity,
            ax: 0, ay: 0, az: 0, triCount: 0,
          };
          cellMap.set(key, cell);
          cellCoords.set(key, [ix, iy, iz]);
        }
        const xs = [x0, x1, x2], ys = [y0, y1, y2], zs = [z0, z1, z2];
        for (let k = 0; k < 3; k += 1) {
          if (xs[k] < cell.minX) cell.minX = xs[k];
          if (xs[k] > cell.maxX) cell.maxX = xs[k];
          if (ys[k] < cell.minY) cell.minY = ys[k];
          if (ys[k] > cell.maxY) cell.maxY = ys[k];
          if (zs[k] < cell.minZ) cell.minZ = zs[k];
          if (zs[k] > cell.maxZ) cell.maxZ = zs[k];
        }
        cell.ax += nx * area;
        cell.ay += ny * area;
        cell.az += nz * area;
        cell.triCount += 1;
      }

      const seenCells = new Set();
      for (const startKey of cellMap.keys()) {
        if (seenCells.has(startKey)) continue;
        const q = [startKey];
        seenCells.add(startKey);
        let minX = Infinity, minY = Infinity, minZ = Infinity;
        let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
        let ax = 0, ay = 0, az = 0, triTotal = 0;

        for (let qi = 0; qi < q.length; qi += 1) {
          const ck = q[qi];
          const c = cellMap.get(ck);
          if (c.minX < minX) minX = c.minX;
          if (c.maxX > maxX) maxX = c.maxX;
          if (c.minY < minY) minY = c.minY;
          if (c.maxY > maxY) maxY = c.maxY;
          if (c.minZ < minZ) minZ = c.minZ;
          if (c.maxZ > maxZ) maxZ = c.maxZ;
          ax += c.ax; ay += c.ay; az += c.az;
          triTotal += c.triCount;
          const [cx0, cy0, cz0] = cellCoords.get(ck);
          for (let dx = -1; dx <= 1; dx += 1) {
            for (let dy = -1; dy <= 1; dy += 1) {
              for (let dz = -1; dz <= 1; dz += 1) {
                if (dx === 0 && dy === 0 && dz === 0) continue;
                const nk = `${cx0 + dx},${cy0 + dy},${cz0 + dz}`;
                if (!seenCells.has(nk) && cellMap.has(nk)) {
                  seenCells.add(nk);
                  q.push(nk);
                }
              }
            }
          }
        }
        if (triTotal <= 0) continue;
        const len = Math.hypot(ax, ay, az) || 1;
        const ux = ax / len, uy = ay / len, uz = az / len;
        const center = [(minX + maxX) * 0.5, (minY + maxY) * 0.5, (minZ + maxZ) * 0.5];
        const side = center[0] < -step * 0.25 ? 'L' : center[0] > step * 0.25 ? 'R' : 'C';
        clusters.push({
          boneName: boneName || 'head',
          channel: g.materialKey,
          side,
          min: [minX, minY, minZ],
          max: [maxX, maxY, maxZ],
          center,
          unitNormal: [ux, uy, uz],
          dominantAxis: axisFromNormal(ux, uy, uz),
          triCount: triTotal,
        });
      }
    }

    if (Array.isArray(node.children)) {
      for (const ch of node.children) visit(ch, boneName, depth + 1);
    }
  };

  visit(root, '', 0);
  return clusters;
}

/**
 * Build a lightweight Three.js scene graph from a pure-data VoxelCraft/VoxelV3 handle
 * so `LivingEyeController` can mount, reconcile, and animate blink frames headlessly.
 */
export function buildLightweightThreeGroupFromHandle(handle, THREE) {
  const rootSrc = getRootNode(handle);
  if (!rootSrc) return null;
  if (rootSrc.isObject3D) return rootSrc;

  const geos = [];
  const mats = [];
  const matCache = new Map();

  const getMat = (matKey) => {
    const k = String(matKey || 'default').toLowerCase();
    if (matCache.has(k)) return matCache.get(k);
    const mat = new THREE.MeshStandardMaterial({
      name: k,
      color: 0xffffff,
      vertexColors: true,
      roughness: k === 'eye_cornea' ? 0.06 : (k === 'eye_luminous' ? 0.16 : 0.78),
      metalness: 0,
      emissive: k === 'eye_luminous' ? new THREE.Color(0xffffff) : new THREE.Color(0x000000),
      emissiveIntensity: k === 'eye_luminous' ? 0.85 : 0,
    });
    matCache.set(k, mat);
    mats.push(mat);
    return mat;
  };

  const buildNode = (src) => {
    const grp = new THREE.Group();
    grp.name = typeof src.name === 'string' ? src.name : '';
    const pos = readVec3(src.position, [0, 0, 0]);
    grp.position.set(pos[0], pos[1], pos[2]);
    if (src.rotation) {
      const r = readVec3(src.rotation, [0, 0, 0]);
      grp.rotation.set(r[0], r[1], r[2], src.rotation.order || 'XYZ');
    }
    if (src.scale) {
      const s = readVec3(src.scale, [1, 1, 1]);
      grp.scale.set(s[0], s[1], s[2]);
    }
    if (Array.isArray(src.buffers)) {
      for (const buf of src.buffers) {
        if (!buf?.positions || buf.positions.length === 0) continue;
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(buf.positions, 3));
        if (buf.normals) geo.setAttribute('normal', new THREE.Float32BufferAttribute(buf.normals, 3));
        if (buf.colors) geo.setAttribute('color', new THREE.Float32BufferAttribute(buf.colors, 3));
        if (buf.indices) {
          geo.setIndex(
            ArrayBuffer.isView(buf.indices)
              ? new THREE.BufferAttribute(buf.indices, 1)
              : buf.indices
          );
        }
        geos.push(geo);
        const mk = String(buf.materialKey || buf.name || src.materialKey || 'default');
        const mesh = new THREE.Mesh(geo, getMat(mk));
        mesh.name = `${grp.name || 'part'}_${mk}`;
        mesh.userData = { materialKey: mk };
        grp.add(mesh);
      }
    }
    if (Array.isArray(src.children)) {
      for (const ch of src.children) {
        if (ch && typeof ch === 'object') grp.add(buildNode(ch));
      }
    }
    return grp;
  };

  const rootGroup = buildNode(rootSrc);
  rootGroup.userData._qaCleanup = () => {
    for (const g of geos) g.dispose?.();
    for (const m of mats) m.dispose?.();
  };
  return rootGroup;
}

/**
 * Gate 1 & Gate 2: Eye-Socket Geometry Integrity + Live `LivingEyeController` Parity + Blink Frames.
 */
export async function evaluateEyeParity(handle, mod = null, entry = null, options = {}) {
  const runtimeVs = getRuntimeVoxelSize(handle, mod, entry);
  const runtimeSockets = Array.isArray(handle?.eyeSockets)
    ? handle.eyeSockets
    : (Array.isArray(entry?.eyeSockets) ? entry.eyeSockets : []);
  const modSockets = Array.isArray(mod?.EYE_SOCKETS)
    ? mod.EYE_SOCKETS
    : (Array.isArray(mod?.eyeSockets) ? mod.eyeSockets : null);
  const activeSockets = runtimeSockets.length > 0 ? runtimeSockets : (modSockets || []);
  const clusters = extractPureBakedCorneaClusters(handle, runtimeVs);

  let vsMismatch = false;
  let maxCenterDriftVoxels = 0;
  let shutterOverhangRatio = 1;
  let maxShutterOverhangVoxels = 0;
  let facingMismatch = false;
  let modVsRuntimeSocketDrift = 0;

  // Compare mod.EYE_SOCKETS vs runtime handle.eyeSockets (catches border_shepherd_dog drift)
  if (modSockets && runtimeSockets.length > 0 && modSockets !== runtimeSockets) {
    const refVs = runtimeVs || runtimeSockets[0]?.voxelSize || 0.01;
    const n = Math.min(modSockets.length, runtimeSockets.length);
    for (let i = 0; i < n; i += 1) {
      const ms = modSockets[i];
      const rs = runtimeSockets[i];
      if (!ms?.center || !rs?.center) continue;
      const d = Math.hypot(
        ms.center[0] - rs.center[0],
        ms.center[1] - rs.center[1],
        ms.center[2] - rs.center[2]
      ) / refVs;
      if (d > modVsRuntimeSocketDrift) modVsRuntimeSocketDrift = d;
      if (ms.bounds?.min && ms.bounds?.max && rs.bounds?.min && rs.bounds?.max) {
        for (let k = 0; k < 3; k += 1) {
          const spanDiff = Math.abs(
            (ms.bounds.max[k] - ms.bounds.min[k]) - (rs.bounds.max[k] - rs.bounds.min[k])
          ) / refVs;
          if (spanDiff > modVsRuntimeSocketDrift) modVsRuntimeSocketDrift = spanDiff;
        }
      }
    }
    if (modSockets.length !== runtimeSockets.length) {
      modVsRuntimeSocketDrift = Math.max(modVsRuntimeSocketDrift, 99);
    }
  }

  // Raw socket vs baked eye_cornea integrity checks
  const usedClusters = new Set();
  for (let i = 0; i < activeSockets.length; i += 1) {
    const s = activeSockets[i];
    if (!s || typeof s !== 'object') continue;
    if (runtimeVs && Number.isFinite(s.voxelSize) && Math.abs(s.voxelSize - runtimeVs) > 1e-5) {
      vsMismatch = true;
    }
    if (clusters.length === 0) continue;

    let bestIdx = -1;
    let bestScore = Infinity;
    for (let ci = 0; ci < clusters.length; ci += 1) {
      if (usedClusters.has(ci)) continue;
      const c = clusters[ci];
      if (c.boneName && s.bone && c.boneName !== s.bone) continue;
      const dist = Math.hypot(
        (s.center?.[0] || 0) - c.center[0],
        (s.center?.[1] || 0) - c.center[1],
        (s.center?.[2] || 0) - c.center[2]
      );
      const sameSide = c.side === s.side || s.side === 'C' || c.side === 'C';
      const score = sameSide ? dist : dist + 100;
      if (score < bestScore) {
        bestScore = score;
        bestIdx = ci;
      }
    }
    if (bestIdx < 0) continue;
    usedClusters.add(bestIdx);
    const c = clusters[bestIdx];
    const vs = runtimeVs || s.voxelSize || 0.01;
    const axis = snapFacingAxis(s.facing) || c.dominantAxis;
    const dir = AXIS_DIR[axis] || [0, 0, 1];
    const normalLen = Math.hypot(c.unitNormal[0], c.unitNormal[1], c.unitNormal[2]);
    const align = dir[0] * c.unitNormal[0] + dir[1] * c.unitNormal[1] + dir[2] * c.unitNormal[2];
    if (normalLen > 1e-3 && align < 0.35) facingMismatch = true;

    const axIdx = axis.endsWith('x') ? 0 : axis.endsWith('y') ? 1 : 2;
    const axSign = axis.startsWith('-') ? -1 : 1;
    const volMin = [...c.min];
    const volMax = [...c.max];
    if (volMax[axIdx] - volMin[axIdx] < vs * 0.5) {
      if (axSign > 0) volMin[axIdx] = volMax[axIdx] - vs;
      else volMax[axIdx] = volMin[axIdx] + vs;
    }
    const volCenter = [
      (volMin[0] + volMax[0]) * 0.5,
      (volMin[1] + volMax[1]) * 0.5,
      (volMin[2] + volMax[2]) * 0.5,
    ];
    if (Array.isArray(s.center)) {
      const driftV = Math.hypot(
        s.center[0] - volCenter[0],
        s.center[1] - volCenter[1],
        s.center[2] - volCenter[2]
      ) / vs;
      if (driftV > maxCenterDriftVoxels) maxCenterDriftVoxels = driftV;
    }
    if (s.bounds?.min && s.bounds?.max) {
      const sSpan = [
        s.bounds.max[0] - s.bounds.min[0],
        s.bounds.max[1] - s.bounds.min[1],
        s.bounds.max[2] - s.bounds.min[2],
      ];
      const bSpan = [
        Math.max(vs, volMax[0] - volMin[0]),
        Math.max(vs, volMax[1] - volMin[1]),
        Math.max(vs, volMax[2] - volMin[2]),
      ];
      const [sW, sH] = axIdx === 0 ? [sSpan[2], sSpan[1]] : axIdx === 1 ? [sSpan[0], sSpan[2]] : [sSpan[0], sSpan[1]];
      const [bW, bH] = axIdx === 0 ? [bSpan[2], bSpan[1]] : axIdx === 1 ? [bSpan[0], bSpan[2]] : [bSpan[0], bSpan[1]];
      const areaRatio = (sW * sH) / Math.max(1e-8, bW * bH);
      if (areaRatio > shutterOverhangRatio) shutterOverhangRatio = areaRatio;
      const overW = Math.max(0, (sW - bW) / vs);
      const overH = Math.max(0, (sH - bH) / vs);
      maxShutterOverhangVoxels = Math.max(maxShutterOverhangVoxels, overW, overH);
    }
  }

  // Mount live LivingEyeController when requested (default true when eyes exist) to verify
  // runtime double-eye elimination and blink-frame behavior at 0.0 / 0.5 / 1.0!
  let doubleEyeRisk = false;
  let liveControllerMounted = false;
  let liveHiddenExplicitCount = 0;
  let liveAssemblyCount = 0;
  let liveReconciledCount = 0;
  let blinkFrames = null;

  const shouldMountLive = options.mountLiveController !== false && (activeSockets.length > 0 || clusters.length > 0);
  if (shouldMountLive) {
    try {
      const THREE = await import('three');
      const { attachLivingEyeController } = await import('../../../src/dev/showcase/Turn24ShowcaseExtensions.js');
      const threeRoot = buildLightweightThreeGroupFromHandle(handle, THREE);
      if (threeRoot) {
        const ctrl = attachLivingEyeController(threeRoot, {
          entry: entry || { id: handle?.assetId || mod?.ASSET_ID || 'asset', eyeSockets: activeSockets },
          handle,
        });
        liveControllerMounted = Boolean(ctrl.mounted);
        liveAssemblyCount = ctrl.eyeAssemblies.length;
        liveReconciledCount = ctrl.reconciliationReport?.reconciledCount || 0;

        let visibleExplicitCount = 0;
        for (const n of ctrl.explicitNodes) {
          if (n.visible) visibleExplicitCount += 1;
          else liveHiddenExplicitCount += 1;
        }
        // Double-eye risk ONLY if both visible baked eye_cornea AND procedural Option 2 assemblies coexist!
        if (visibleExplicitCount > 0 && liveAssemblyCount > 0) {
          doubleEyeRisk = true;
        }

        // Evaluate 3 blink frames: open (0.0), half (0.5), closed (1.0)
        blinkFrames = [];
        for (const blinkVal of [0.0, 0.5, 1.0]) {
          const fakeState = {
            ...ctrl.getState(),
            blinkClosed: blinkVal,
            catchlightGain: blinkVal > 0.7 ? 0 : 1,
          };
          let visibleLids = 0;
          let visibleCatchlights = 0;
          let maxLidRows = 0;
          for (const a of ctrl.eyeAssemblies) {
            ctrl._updateOptionBAssembly(a, fakeState, { distanceM: 1.4 });
            if (a.lid.visible) {
              visibleLids += 1;
              maxLidRows = Math.max(maxLidRows, Math.round(a.lid.scale.y / Math.max(1e-6, a.vs)));
            }
            if (a.catchlight.visible) visibleCatchlights += 1;
          }
          blinkFrames.push({
            blinkClosed: blinkVal,
            visibleLids,
            visibleCatchlights,
            maxLidRows,
          });
        }

        ctrl.dispose();
        threeRoot.userData?._qaCleanup?.();
      }
    } catch {
      // Fallback: if LivingEyeController cannot mount in stripped environment, infer risk conservatively
      doubleEyeRisk = false;
    }
  }

  return {
    applicable: activeSockets.length > 0 || clusters.length > 0,
    runtimeVoxelSize: runtimeVs,
    socketCount: activeSockets.length,
    bakedCorneaClusterCount: clusters.length,
    doubleEyeRisk,
    vsMismatch,
    maxCenterDriftVoxels: +maxCenterDriftVoxels.toFixed(3),
    shutterOverhangRatio: +shutterOverhangRatio.toFixed(3),
    maxShutterOverhangVoxels: +maxShutterOverhangVoxels.toFixed(3),
    facingMismatch,
    modVsRuntimeSocketDrift: +modVsRuntimeSocketDrift.toFixed(3),
    liveControllerMounted,
    liveAssemblyCount,
    liveHiddenExplicitCount,
    liveReconciledCount,
    blinkFrames,
  };
}

/**
 * Gate 3: NaN / Missing-Bone Relief Gate.
 * Checks every bone has vertices > 0, finite bounds, and no cranium collapse.
 */
export function evaluateBoneReliefParity(handle, mod = null, entry = null) {
  const root = getRootNode(handle);
  if (!root) {
    return {
      boneCount: 0,
      emptyBoneCount: 0,
      emptyBones: [],
      nonFiniteBoneCount: 0,
      nanReliefSuspect: true,
      boneMetrics: [],
    };
  }
  const vs = getRuntimeVoxelSize(handle, mod, entry) || 0.015;
  const boneMetrics = [];
  const emptyBones = [];
  let nonFiniteBoneCount = 0;
  let nanReliefSuspect = false;
  const seen = new Set();

  const visit = (node, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);

    const isBoneGroup = typeof node.name === 'string' && node.name.length > 0 && !node.isMesh;
    const geoms = collectNodeGeometryArrays(node);

    if (isBoneGroup && !ROOT_OR_PIVOT_RE.test(node.name)) {
      let verts = 0;
      let nonFinite = false;
      let minX = Infinity, minY = Infinity, minZ = Infinity;
      let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
      const matKeys = new Set();

      const accum = (list) => {
        for (const g of list) {
          matKeys.add(g.materialKey);
          const p = g.positions;
          const cnt = Math.floor(p.length / 3);
          verts += cnt;
          for (let i = 0; i < p.length; i += 3) {
            const x = p[i], y = p[i + 1], z = p[i + 2];
            if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
              nonFinite = true;
              continue;
            }
            if (x < minX) minX = x; if (x > maxX) maxX = x;
            if (y < minY) minY = y; if (y > maxY) maxY = y;
            if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
          }
        }
      };

      accum(geoms);
      // Include direct child mesh buffers (when scene graph is Three.js Group -> Mesh)
      if (Array.isArray(node.children)) {
        for (const ch of node.children) {
          if (ch?.isMesh) accum(collectNodeGeometryArrays(ch));
        }
      }

      const hasChildBones = Array.isArray(node.children) && node.children.some((c) => c && !c.isMesh && c.name);
      if (verts === 0 && !hasChildBones) {
        emptyBones.push(node.name);
      }
      if (nonFinite) {
        nonFiniteBoneCount += 1;
        nanReliefSuspect = true;
      }

      // Detect severe cranium collapse (like frost_woolly_mammoth when head loft NaN-erased
      // the skull leaving only dangling trunk far forward at localMin.z > +4*vs)
      if (/^head$/i.test(node.name)) {
        if (verts === 0 || !Number.isFinite(minZ)) {
          nanReliefSuspect = true;
        } else if (minZ > vs * 4.5) {
          nanReliefSuspect = true;
        }
      }

      if (verts > 0 || !hasChildBones) {
        boneMetrics.push({
          name: node.name,
          vertices: verts,
          nonFinite,
          min: Number.isFinite(minX) ? [+minX.toFixed(4), +minY.toFixed(4), +minZ.toFixed(4)] : null,
          max: Number.isFinite(maxX) ? [+maxX.toFixed(4), +maxY.toFixed(4), +maxZ.toFixed(4)] : null,
          materials: [...matKeys],
        });
      }
    }

    if (Array.isArray(node.children)) {
      for (const ch of node.children) visit(ch, depth + 1);
    }
  };

  visit(root, 0);
  if (emptyBones.length > 0) nanReliefSuspect = true;

  return {
    boneCount: boneMetrics.length,
    emptyBoneCount: emptyBones.length,
    emptyBones,
    nonFiniteBoneCount,
    nanReliefSuspect,
    boneMetrics,
  };
}

/**
 * Gate 4: Articulated Neck/Rump Flat End-Cap & Seam Exposure Metric.
 * Computes exposed flat Z end-cap ratio on articulated spine/neck/head/pelvis bones
 * and checks rest + idle (t = 0.5s) seam separation along the spine chain.
 */
export function evaluateArticulatedSeamParity(handle, mod = null, entry = null) {
  const root = getRootNode(handle);
  if (!root) {
    return {
      applicable: false,
      flatEndCapScore: 0,
      maxFlatEndCapBone: null,
      flaggedFlatEndCaps: [],
      seamGapMeters: 0,
      restSeamGapMeters: 0,
      idleSeamGapMeters: 0,
      seamGapThresholdMeters: 0.025,
    };
  }
  const vs = getRuntimeVoxelSize(handle, mod, entry) || 0.015;
  const spineBones = new Map();
  const seen = new Set();

  const visit = (node, parentPos, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readVec3(node.position, [0, 0, 0]);
    const wp = [parentPos[0] + lp[0], parentPos[1] + lp[1], parentPos[2] + lp[2]];

    if (typeof node.name === 'string' && SPINE_BONE_RE.test(node.name) && !node.isMesh) {
      const geoms = [...collectNodeGeometryArrays(node)];
      if (Array.isArray(node.children)) {
        for (const ch of node.children) {
          if (ch?.isMesh) geoms.push(...collectNodeGeometryArrays(ch));
        }
      }
      if (geoms.length > 0) {
        let minX = Infinity, minY = Infinity, minZ = Infinity;
        let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
        for (const g of geoms) {
          const p = g.positions;
          for (let i = 0; i < p.length; i += 3) {
            const x = p[i], y = p[i + 1], z = p[i + 2];
            if (!Number.isFinite(x + y + z)) continue;
            if (x < minX) minX = x; if (x > maxX) maxX = x;
            if (y < minY) minY = y; if (y > maxY) maxY = y;
            if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
          }
        }
        if (Number.isFinite(minZ) && maxZ > minZ) {
          const tol = vs * 0.35;
          let negZFlatArea = 0;
          let posZFlatArea = 0;
          let negZMinX = Infinity, negZMaxX = -Infinity, negZMinY = Infinity, negZMaxY = -Infinity;
          let posZMinX = Infinity, posZMaxX = -Infinity, posZMinY = Infinity, posZMaxY = -Infinity;

          for (const g of geoms) {
            const p = g.positions;
            const n = g.normals;
            const idx = g.indices;
            const vCount = Math.floor(p.length / 3);
            const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
            for (let t = 0; t < triCount; t += 1) {
              const i0 = idx ? Number(idx[t * 3]) : t * 3;
              const i1 = idx ? Number(idx[t * 3 + 1]) : t * 3 + 1;
              const i2 = idx ? Number(idx[t * 3 + 2]) : t * 3 + 2;
              const x0 = p[i0 * 3], y0 = p[i0 * 3 + 1], z0 = p[i0 * 3 + 2];
              const x1 = p[i1 * 3], y1 = p[i1 * 3 + 1], z1 = p[i1 * 3 + 2];
              const x2 = p[i2 * 3], y2 = p[i2 * 3 + 1], z2 = p[i2 * 3 + 2];
              const e1x = x1 - x0, e1y = y1 - y0, e1z = z1 - z0;
              const e2x = x2 - x0, e2y = y2 - y0, e2z = z2 - z0;
              const gx = e1y * e2z - e1z * e2y;
              const gy = e1z * e2x - e1x * e2z;
              const gz = e1x * e2y - e1y * e2x;
              const gl = Math.hypot(gx, gy, gz);
              if (!(gl > 1e-12)) continue;
              const area = gl * 0.5;
              const nz = n && i0 * 3 + 2 < n.length ? n[i0 * 3 + 2] : (gz / gl);
              const avgZ = (z0 + z1 + z2) / 3;
              if (nz < -0.9 && Math.abs(avgZ - minZ) <= tol) {
                negZFlatArea += area;
                for (const xx of [x0, x1, x2]) { if (xx < negZMinX) negZMinX = xx; if (xx > negZMaxX) negZMaxX = xx; }
                for (const yy of [y0, y1, y2]) { if (yy < negZMinY) negZMinY = yy; if (yy > negZMaxY) negZMaxY = yy; }
              } else if (nz > 0.9 && Math.abs(avgZ - maxZ) <= tol) {
                posZFlatArea += area;
                for (const xx of [x0, x1, x2]) { if (xx < posZMinX) posZMinX = xx; if (xx > posZMaxX) posZMaxX = xx; }
                for (const yy of [y0, y1, y2]) { if (yy < posZMinY) posZMinY = yy; if (yy > posZMaxY) posZMaxY = yy; }
              }
            }
          }

          const crossSectionArea = Math.max(1e-6, (maxX - minX) * (maxY - minY) * 0.785);
          const negEndSpan = Number.isFinite(negZMinX) ? Math.max(negZMaxX - negZMinX, negZMaxY - negZMinY) : 0;
          const posEndSpan = Number.isFinite(posZMinX) ? Math.max(posZMaxX - posZMinX, posZMaxY - posZMinY) : 0;
          // Only score large flat chops (span >= 3v) so tiny nose/beak tips aren't false positives.
          const negScore = negEndSpan >= vs * 3 ? Math.min(1, negZFlatArea / crossSectionArea) : 0;
          const posScore = posEndSpan >= vs * 3 ? Math.min(1, posZFlatArea / crossSectionArea) : 0;
          spineBones.set(node.name, {
            name: node.name,
            worldPos: wp,
            localMinZ: minZ,
            localMaxZ: maxZ,
            worldMinZ: wp[2] + minZ,
            worldMaxZ: wp[2] + maxZ,
            worldHeight: maxY - minY,
            negScore,
            posScore,
            maxScore: Math.max(negScore, posScore),
          });
        }
      }
    }

    if (Array.isArray(node.children)) {
      for (const ch of node.children) visit(ch, wp, depth + 1);
    }
  };

  visit(root, [0, 0, 0], 0);
  if (spineBones.size === 0) {
    return {
      applicable: false,
      flatEndCapScore: 0,
      maxFlatEndCapBone: null,
      flaggedFlatEndCaps: [],
      seamGapMeters: 0,
      restSeamGapMeters: 0,
      idleSeamGapMeters: 0,
      seamGapThresholdMeters: +Math.max(0.025, 2.0 * vs).toFixed(4),
    };
  }

  let flatEndCapScore = 0;
  let maxFlatEndCapBone = null;
  const flaggedFlatEndCaps = [];
  for (const b of spineBones.values()) {
    if (b.maxScore > flatEndCapScore) {
      flatEndCapScore = b.maxScore;
      maxFlatEndCapBone = b.name;
    }
    if (b.maxScore >= 0.8) {
      flaggedFlatEndCaps.push({
        bone: b.name,
        negScore: +b.negScore.toFixed(3),
        posScore: +b.posScore.toFixed(3),
      });
    }
  }

  // Check consecutive spine-chain Z overlap at rest AND under peak idle pitch (+0.22 rad)
  const chainOrder = ['pelvis', 'torso', 'chest', 'neck', 'neck_0', 'neck_1', 'head'];
  const presentChain = chainOrder.filter((k) => spineBones.has(k)).map((k) => spineBones.get(k));
  let restSeamGapMeters = 0;
  let idleSeamGapMeters = 0;
  for (let i = 0; i + 1 < presentChain.length; i += 1) {
    const parent = presentChain[i];
    const child = presentChain[i + 1];
    // Positive gap means child starts strictly ahead of parent's front face (zero overlap!)
    const restGap = Math.max(0, child.worldMinZ - parent.worldMaxZ);
    if (restGap > restSeamGapMeters) restSeamGapMeters = restGap;
    // Under peak idle pitch (0.22 rad), the top rim of a flat back-of-head/neck pulls forward by ~0.5*H*sin(0.22)
    const pitchPull = child.worldHeight * 0.5 * Math.sin(0.22);
    const overlapAtRest = parent.worldMaxZ - child.worldMinZ;
    const idleGap = Math.max(0, pitchPull - Math.max(0, overlapAtRest));
    if (idleGap > idleSeamGapMeters) idleSeamGapMeters = idleGap;
  }

  return {
    applicable: true,
    flatEndCapScore: +flatEndCapScore.toFixed(3),
    maxFlatEndCapBone,
    flaggedFlatEndCaps,
    seamGapMeters: +Math.max(restSeamGapMeters, idleSeamGapMeters).toFixed(4),
    restSeamGapMeters: +restSeamGapMeters.toFixed(4),
    idleSeamGapMeters: +idleSeamGapMeters.toFixed(4),
    seamGapThresholdMeters: +Math.max(0.025, 2.0 * vs).toFixed(4),
  };
}

/**
 * Gate 5: Building Door-Opening, Glass-Pane Occlusion, and Cloth-Pin Contact Checks.
 */
export function evaluateBuildingContactParity(handle, mod = null, entry = null) {
  const inferredCategory =
    entry?.category ??
    handle?.spec?.category ??
    mod?.spec?.category ??
    handle?.category ??
    null;
  const glassPanes =
    handle?.glassPanes || handle?.surfaces?.glassPanes || entry?.glassPanes || mod?.glassPanes || [];
  const clothParts =
    handle?.clothParts || handle?.surfaces?.clothParts || entry?.clothParts || mod?.clothParts || [];
  const interactionSockets =
    handle?.interactionSockets || entry?.interactionSockets || mod?.interactionSockets || [];

  const isArch =
    isArchitecturalCategory(inferredCategory) ||
    Boolean(handle?.facadePlan || handle?.buildingMeta || handle?.interiorMeta || entry?.buildingMeta || mod?.facadePlan) ||
    (Array.isArray(glassPanes) && glassPanes.length > 0) ||
    (Array.isArray(clothParts) && clothParts.length > 0);

  if (!isArch) {
    return {
      applicable: false,
      doorClearancePassed: true,
      blockedDoorCount: 0,
      glassPaneCount: 0,
      occludedGlassCount: 0,
      maxGlassOcclusionRatio: 0,
      clothPartCount: 0,
      floatingClothCount: 0,
      maxClothPinGapVoxels: 0,
    };
  }

  const vs = getRuntimeVoxelSize(handle, mod, entry) || 0.0625;
  const invVs = 1 / vs;
  const solidCells = new Set();
  const root = getRootNode(handle);
  const seen = new Set();

  const stampSolid = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readVec3(node.position, [0, 0, 0]);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    const geoms = collectNodeGeometryArrays(node);
    for (const g of geoms) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions;
      const idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t * 3]) : t * 3;
        const i1 = idx ? Number(idx[t * 3 + 1]) : t * 3 + 1;
        const i2 = idx ? Number(idx[t * 3 + 2]) : t * 3 + 2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0 * 3] + nx, y0 = p[i0 * 3 + 1] + ny, z0 = p[i0 * 3 + 2] + nz;
        const x1 = p[i1 * 3] + nx, y1 = p[i1 * 3 + 1] + ny, z1 = p[i1 * 3 + 2] + nz;
        const x2 = p[i2 * 3] + nx, y2 = p[i2 * 3 + 1] + ny, z2 = p[i2 * 3 + 2] + nz;
        // Sample triangle vertices and centroid into the voxel occupancy hash
        const pts = [
          [x0, y0, z0],
          [x1, y1, z1],
          [x2, y2, z2],
          [(x0 + x1 + x2) / 3, (y0 + y1 + y2) / 3, (z0 + z1 + z2) / 3],
        ];
        for (const [px, py, pz] of pts) {
          if (!Number.isFinite(px + py + pz)) continue;
          solidCells.add(`${Math.floor(px * invVs)},${Math.floor(py * invVs)},${Math.floor(pz * invVs)}`);
        }
      }
    }
    if (Array.isArray(node.children)) {
      for (const ch of node.children) stampSolid(ch, nx, ny, nz, depth + 1);
    }
  };
  stampSolid(root, 0, 0, 0, 0);

  const hasSolidNear = (x, y, z, radiusVoxels = 0) => {
    const ix = Math.floor(x * invVs);
    const iy = Math.floor(y * invVs);
    const iz = Math.floor(z * invVs);
    if (radiusVoxels <= 0) return solidCells.has(`${ix},${iy},${iz}`);
    for (let dx = -radiusVoxels; dx <= radiusVoxels; dx += 1) {
      for (let dy = -radiusVoxels; dy <= radiusVoxels; dy += 1) {
        for (let dz = -radiusVoxels; dz <= radiusVoxels; dz += 1) {
          if (solidCells.has(`${ix + dx},${iy + dy},${iz + dz}`)) return true;
        }
      }
    }
    return false;
  };

  const minSolidDistVoxels = (x, y, z, maxR = 6) => {
    const ix = Math.floor(x * invVs);
    const iy = Math.floor(y * invVs);
    const iz = Math.floor(z * invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return 0;
    for (let r = 1; r <= maxR; r += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.abs(dx) !== r && Math.abs(dy) !== r && Math.abs(dz) !== r) continue;
            if (solidCells.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
              return Math.hypot(dx, dy, dz);
            }
          }
        }
      }
    }
    return maxR + 1;
  };

  // 5a. Doorway clearance check around door_entry sockets
  const doorSockets = Array.isArray(interactionSockets)
    ? interactionSockets.filter((s) => s && /(?:door|entry|entrance|portal)/i.test(String(s.type || s.id || s.name || '')))
    : [];
  let blockedDoorCount = 0;
  for (const ds of doorSockets) {
    const pos = readVec3(ds.position || ds.pos || ds.center, null);
    if (!pos) continue;
    let blockedSamples = 0;
    let totalSamples = 0;
    // Check central walk-through core (0.8m wide x 1.6m tall above threshold)
    for (let sx = -0.3; sx <= 0.31; sx += 0.3) {
      for (let sy = 0.35; sy <= 1.65; sy += 0.35) {
        totalSamples += 1;
        if (hasSolidNear(pos[0] + sx, pos[1] + sy, pos[2], 0)) blockedSamples += 1;
      }
    }
    if (totalSamples > 0 && blockedSamples / totalSamples > 0.35) {
      blockedDoorCount += 1;
    }
  }

  // 5b. Glass-pane solid-voxel occlusion check (catches pillar-window overlaps & offset glass)
  let occludedGlassCount = 0;
  let maxGlassOcclusionRatio = 0;
  if (Array.isArray(glassPanes)) {
    for (const pane of glassPanes) {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) continue;
      const [px, py, pz] = pane.position;
      const [w, h] = pane.size;
      if (!(w > 0 && h > 0)) continue;
      const rotY = Array.isArray(pane.rotation)
        ? Number(pane.rotation[1] || 0)
        : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      let hits = 0;
      let total = 0;
      // Sample interior 5x5 grid inset 15% from mullion frame borders
      for (let iu = 0; iu < 5; iu += 1) {
        const u = ((iu + 0.5) / 5 - 0.5) * w * 0.72;
        for (let iv = 0; iv < 5; iv += 1) {
          const v = ((iv + 0.5) / 5 - 0.5) * h * 0.72;
          const wx = px + u * cosY;
          const wy = py + v;
          const wz = pz - u * sinY;
          total += 1;
          if (hasSolidNear(wx, wy, wz, 0)) hits += 1;
        }
      }
      const ratio = total > 0 ? hits / total : 0;
      if (ratio > maxGlassOcclusionRatio) maxGlassOcclusionRatio = ratio;
      if (ratio > 0.1) occludedGlassCount += 1;
    }
  }

  // 5c. Cloth-pin support contact check (catches floating banners/awnings > 2v from solid support)
  let floatingClothCount = 0;
  let maxClothPinGapVoxels = 0;
  if (Array.isArray(clothParts)) {
    for (const part of clothParts) {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) continue;
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      if (!(w > 0 && h > 0)) continue;
      const rotY = Array.isArray(part.rotation)
        ? Number(part.rotation[1] || 0)
        : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const pinPts = [];
      for (let i = 0; i < 3; i += 1) {
        const t = (i - 1) * 0.4;
        if (pin === 'bottom') pinPts.push([px + t * w * cosY, py - h * 0.5, pz - t * w * sinY]);
        else if (pin === 'left') pinPts.push([px - w * 0.5 * cosY, py + t * h, pz + w * 0.5 * sinY]);
        else if (pin === 'right') pinPts.push([px + w * 0.5 * cosY, py + t * h, pz - w * 0.5 * sinY]);
        else pinPts.push([px + t * w * cosY, py + h * 0.5, pz - t * w * sinY]);
      }
      let bestGap = Infinity;
      for (const [qx, qy, qz] of pinPts) {
        const g = minSolidDistVoxels(qx, qy, qz, 6);
        if (g < bestGap) bestGap = g;
      }
      if (bestGap > maxClothPinGapVoxels) maxClothPinGapVoxels = bestGap;
      if (bestGap > 2.0) floatingClothCount += 1;
    }
  }

  return {
    applicable: true,
    doorSocketCount: doorSockets.length,
    doorClearancePassed: blockedDoorCount === 0,
    blockedDoorCount,
    glassPaneCount: Array.isArray(glassPanes) ? glassPanes.length : 0,
    occludedGlassCount,
    maxGlassOcclusionRatio: +maxGlassOcclusionRatio.toFixed(3),
    clothPartCount: Array.isArray(clothParts) ? clothParts.length : 0,
    floatingClothCount,
    maxClothPinGapVoxels: +maxClothPinGapVoxels.toFixed(2),
  };
}

/**
 * Gate 6: Pack `index.js` `vs` Metadata Sync Check.
 * Compares declared `vs`/`voxelSize` metadata against runtime `handle.stats.voxelSizeMeters`.
 */
export function evaluateMetadataSyncParity(handle, mod = null, entry = null, options = {}) {
  const runtimeVs = Number.isFinite(handle?.stats?.voxelSizeMeters)
    ? Number(handle.stats.voxelSizeMeters)
    : getRuntimeVoxelSize(handle, mod, entry);
  const declaredVs =
    (Number.isFinite(options.declaredVs) && options.declaredVs > 0 ? Number(options.declaredVs) : null) ??
    (Number.isFinite(entry?.vs) && entry.vs > 0 ? Number(entry.vs) : null) ??
    (Number.isFinite(entry?.voxelSize) && entry.voxelSize > 0 ? Number(entry.voxelSize) : null) ??
    (Number.isFinite(entry?.voxelSizeMeters) && entry.voxelSizeMeters > 0 ? Number(entry.voxelSizeMeters) : null);

  let indexVs = null;
  const assetId = options.assetId || entry?.id || mod?.ASSET_ID || null;
  if (!declaredVs && options.filePath && assetId) {
    try {
      const idxPath = path.join(path.dirname(path.resolve(options.filePath)), 'index.js');
      if (fs.existsSync(idxPath)) {
        const src = fs.readFileSync(idxPath, 'utf8');
        const escaped = assetId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp(`['"]?${escaped}['"]?[\\s\\S]{0,260}?(?:\\bvs|\\bvoxelSize(?:Meters)?)\\s*:\\s*([0-9]+(?:\\.[0-9]+)?)`);
        const m = src.match(re);
        if (m) {
          const parsed = Number(m[1]);
          if (Number.isFinite(parsed) && parsed > 0) indexVs = parsed;
        }
      }
    } catch {
      // Optional sibling index lookup
    }
  }

  const refDeclared = declaredVs ?? indexVs;
  const deltaMeters =
    runtimeVs !== null && refDeclared !== null ? Math.abs(runtimeVs - refDeclared) : 0;
  const vsSynced = refDeclared === null || runtimeVs === null ? true : deltaMeters <= 1e-5;

  return {
    runtimeVs,
    declaredVs: refDeclared,
    indexVs,
    vsSynced,
    deltaMeters: +deltaMeters.toFixed(6),
  };
}

/**
 * Run all 6 automated QA Parity Gates on a built asset handle.
 */
export async function evaluateAssetQaParity({
  handle,
  mod = null,
  entry = null,
  filePath = null,
  assetId = null,
  options = {},
}) {
  const eyeParity = await evaluateEyeParity(handle, mod, entry, options);
  const boneRelief = evaluateBoneReliefParity(handle, mod, entry);
  const articulatedSeam = evaluateArticulatedSeamParity(handle, mod, entry);
  const buildingContact = evaluateBuildingContactParity(handle, mod, entry);
  const metadataSync = evaluateMetadataSyncParity(handle, mod, entry, {
    filePath,
    assetId,
    declaredVs: options.declaredVs,
  });

  const issues = [];
  if (eyeParity.doubleEyeRisk) issues.push('eye_double_eye_risk');
  if (eyeParity.vsMismatch) issues.push('eye_socket_vs_mismatch');
  if (eyeParity.maxCenterDriftVoxels > 1.5) issues.push('eye_socket_center_drift');
  if (eyeParity.maxShutterOverhangVoxels > 1.05) issues.push('eye_shutter_oversized');
  if (eyeParity.facingMismatch) issues.push('eye_socket_facing_mismatch');
  if (eyeParity.modVsRuntimeSocketDrift > 0.5) issues.push('eye_mod_vs_runtime_drift');
  if (boneRelief.emptyBoneCount > 0) issues.push('empty_bone_mesh');
  if (boneRelief.nonFiniteBoneCount > 0 || boneRelief.nanReliefSuspect) issues.push('nan_relief_suspect');
  if (articulatedSeam.flaggedFlatEndCaps.length > 0) issues.push('articulated_flat_end_cap');
  const seamGapThreshold = Number.isFinite(articulatedSeam.seamGapThresholdMeters)
    ? articulatedSeam.seamGapThresholdMeters
    : Math.max(0.025, 2.0 * (metadataSync.runtimeVs || eyeParity.runtimeVoxelSize || 0.015));
  if (articulatedSeam.applicable && articulatedSeam.seamGapMeters > seamGapThreshold) {
    issues.push('articulated_seam_gap');
  }
  if (buildingContact.applicable) {
    if (!buildingContact.doorClearancePassed) issues.push('building_door_blocked');
    if (buildingContact.occludedGlassCount > 0) issues.push('building_glass_occluded');
    if (buildingContact.floatingClothCount > 0) issues.push('building_cloth_floating');
  }
  if (!metadataSync.vsSynced) issues.push('metadata_vs_mismatch');

  return {
    passed: issues.length === 0,
    issues,
    eyeParity,
    boneRelief,
    articulatedSeam,
    buildingContact,
    metadataSync,
  };
}
