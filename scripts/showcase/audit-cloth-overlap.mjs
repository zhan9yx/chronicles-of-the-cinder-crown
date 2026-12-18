#!/usr/bin/env node
/**
 * @file scripts/showcase/audit-cloth-overlap.mjs
 * Read-only audit: finds `clothParts` sheets that sit on top of a legacy static
 * voxel flag/sail in the same asset, i.e. two sources for one cloth element.
 *
 * Every entry is built exactly as the gallery converts it. Each cloth rectangle
 * is sampled 9x9; rays along its normal against the asset's own opaque meshes
 * sort each sheet into duplicate voxel cloth, embedded, tight clearance or clear.
 *
 * Usage: node scripts/showcase/audit-cloth-overlap.mjs [--out file.json] [--pack <packId>] [--ids a,b,...]
 */

import fs from 'node:fs';
import * as THREE from 'three';
import { packSources, readDescriptor } from '../../src/core/asset_runtime/PackSources.js';
import { convertHandleToThreeGroup } from '../../src/dev/assetViewerApp.js';

const arg = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : fallback;
};
const onlyPack = arg('--pack', null);
const onlyIds = arg('--ids', null)?.split(',');
const outFile = arg('--out', null);
const ray = new THREE.Raycaster();

const tmpColor = new THREE.Color();

// Chromaticity match tolerates baked AO darkening but not a different dye.
function sameDye(a, b) {
  const sa = a.r + a.g + a.b, sb = b.r + b.g + b.b;
  if (sa < 1e-4 || sb < 1e-4) return sa < 1e-4 && sb < 1e-4;
  const ratio = sa / sb;
  return ratio > 0.35 && ratio < 2.2 &&
    Math.abs(a.r / sa - b.r / sb) + Math.abs(a.g / sa - b.g / sb) + Math.abs(a.b / sa - b.b / sb) < 0.12;
}

function hitColor(hit) {
  const colors = hit.object.geometry?.getAttribute?.('color');
  if (!colors || !hit.face) return null;
  return tmpColor.setRGB(colors.getX(hit.face.a), colors.getY(hit.face.a), colors.getZ(hit.face.a)).clone();
}

function nearest(origin, dir, far, meshes) {
  ray.set(origin, dir);
  ray.far = far;
  return ray.intersectObjects(meshes, false)[0] ?? null;
}

/**
 * Per 9x9 sample, rays along the sheet normal from both sides:
 * - dye: solid within 2.5 voxels of the plane whose colour matches the sheet tint
 *   (a painted voxel copy of the same flag or sail);
 * - near: any solid within 2.5 voxels of the plane (sheet laid on a wall, roof or frame);
 * - tight: solid closer than the sheet's flap amplitude (clips while it moves).
 */
function measure(part, root, meshes, vs) {
  const [w, h] = part.size;
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...(part.rotation ?? [0, 0, 0])));
  const n = new THREE.Vector3(0, 0, 1).applyQuaternion(q).transformDirection(root.matrixWorld);
  const centre = new THREE.Vector3(...part.position);
  // Gallery voxel vertex colours carry raw sRGB bytes; compare the tint the same way.
  const hex = part.tint ?? 0x962626;
  const tint = new THREE.Color().setRGB(((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255, THREE.LinearSRGBColorSpace);
  const amp = Math.max(part.amplitude ?? 0.12, vs);
  const band = 2.5 * vs;
  const reach = Math.max(amp, band) + vs;
  let dye = 0, near = 0, tight = 0;
  for (let a = 0; a < 9; a += 1) {
    for (let b = 0; b < 9; b += 1) {
      const p = new THREE.Vector3((a / 8 - 0.5) * w * 0.9, (b / 8 - 0.5) * h * 0.9, 0)
        .applyQuaternion(q).add(centre).applyMatrix4(root.matrixWorld);
      const hits = [
        nearest(p.clone().addScaledVector(n, -reach), n, 2 * reach, meshes),
        nearest(p.clone().addScaledVector(n, reach), n.clone().negate(), 2 * reach, meshes),
      ].filter(Boolean);
      const gap = Math.min(Infinity, ...hits.map((hit) => Math.abs(hit.distance - reach)));
      const inBand = hits.filter((hit) => Math.abs(hit.distance - reach) <= band);
      if (inBand.some((hit) => { const c = hitColor(hit); return c && sameDye(c, tint); })) dye += 1;
      if (inBand.length) near += 1;
      if (gap <= amp) tight += 1;
    }
  }
  return { dye: +(dye / 81).toFixed(2), near: +(near / 81).toFixed(2), tight: +(tight / 81).toFixed(2) };
}

function classify(m) {
  if (m.dye >= 0.2) return 'duplicate_voxel_cloth';
  if (m.near >= 0.4) return 'laid_on_geometry';
  return m.tight >= 0.25 ? 'tight_clearance' : 'clear';
}

const assets = [];
let built = 0;
const failures = [];
for (const rec of packSources()) {
  if (onlyPack && rec.packId !== onlyPack) continue;
  const pack = await readDescriptor(rec);
  for (const entry of pack.entries) {
    if (typeof entry.buildVisual !== 'function' || Object.hasOwn(entry, 'roomKit')) continue;
    if (onlyIds && !onlyIds.includes(entry.id)) continue;
    let handle, converted;
    try {
      handle = entry.buildVisual({ lodLevel: 0 });
      built += 1;
      const parts = handle?.clothParts ?? entry.clothParts ?? [];
      if (!Array.isArray(parts) || !parts.length) continue;
      converted = convertHandleToThreeGroup(handle, false, 0, entry);
      const root = converted.group;
      root.updateMatrixWorld(true);
      const meshes = [];
      root.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) meshes.push(o); });
      const vs = entry.budget?.voxelSizeMeters ?? 0.04;
      assets.push({
        packId: rec.packId, id: entry.id, category: entry.category, vs,
        parts: parts.map((p, i) => {
          const m = measure(p, root, meshes, vs);
          return {
            i, id: p.id, pin: p.pin ?? p.pinnedEdge ?? 'top', size: p.size,
            position: p.position.map((v) => +(+v).toFixed(3)), ...m, verdict: classify(m),
          };
        }),
      });
    } catch (error) {
      failures.push({ id: entry.id, error: String(error?.message ?? error).slice(0, 160) });
    } finally {
      try { converted?.dispose?.(); handle?.dispose?.(); } catch {}
    }
  }
}

const verdicts = {};
for (const a of assets) {
  for (const v of new Set(a.parts.map((p) => p.verdict))) (verdicts[v] ??= { assets: 0, parts: 0 }).assets += 1;
  for (const p of a.parts) verdicts[p.verdict].parts += 1;
}
const summary = {
  built,
  withCloth: assets.length,
  clothParts: assets.reduce((n, a) => n + a.parts.length, 0),
  verdicts,
  failures: failures.length,
};
if (outFile) fs.writeFileSync(outFile, JSON.stringify({ summary, failures, assets }, null, 1) + '\n');
console.log(JSON.stringify(summary));
