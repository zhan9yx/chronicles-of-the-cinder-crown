/**
 * @file scripts/export/lib/neutral-loader.mjs
 * Zero-Three.js neutral pack loader & strict unknown-API guard (Blueprint §3.5 401B).
 *
 * Guarantees:
 * - Provides a strict neutral shim for BufferGeometry, BufferAttribute, and math
 *   classes without importing `three`.
 * - Any access to an unknown or unsupported Three.js API (e.g. Mesh, WebGLRenderer,
 *   ShaderMaterial) throws `NeutralUnknownApiError` carrying `entryId`, `symbol`,
 *   and `callSite` — NEVER silently returns an empty Mesh.
 * - Inspects the 3 allowlisted `mastercraftPart1.js` geometry packs and 103
 *   `math_only` packs read-only, never modifying `src/content/packs/**`.
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  NeutralBox3,
  NeutralBufferAttribute,
  NeutralBufferGeometry,
  NeutralEuler,
  NeutralMatrix4,
  NeutralQuaternion,
  NeutralSphere,
  NeutralVector3,
  geometryToPrimitive,
} from './neutral-geometry.mjs';

export const ALLOWED_NEUTRAL_THREE_SYMBOLS = Object.freeze(
  new Set([
    'BufferGeometry',
    'BufferAttribute',
    'Float32BufferAttribute',
    'Uint16BufferAttribute',
    'Uint32BufferAttribute',
    'Vector3',
    'Euler',
    'Quaternion',
    'Matrix4',
    'Box3',
    'Sphere',
  ])
);

export const THREE_MASTERCRAFT_GEOMETRY_PACKS = Object.freeze([
  'src/content/packs/buildings_civic/grand_freeport_landmarks/mastercraftPart1.js',
  'src/content/packs/buildings_civic/mastercraftPart1.js',
  'src/content/packs/settlement_layouts/mastercraftPart1.js',
]);

export class NeutralUnknownApiError extends Error {
  constructor(entryId, symbol, callSite) {
    super(
      `Unknown or forbidden Three.js API 'THREE.${symbol}' in entry '${entryId}' at ${callSite}`
    );
    this.name = 'NeutralUnknownApiError';
    this.code = 'UNKNOWN_THREE_API';
    this.entryId = entryId;
    this.symbol = symbol;
    this.callSite = callSite;
  }
}

class Float32BufferAttribute extends NeutralBufferAttribute {
  constructor(array, itemSize, normalized = false) {
    super(array instanceof Float32Array ? array : new Float32Array(array), itemSize, normalized);
  }
}

class Uint16BufferAttribute extends NeutralBufferAttribute {
  constructor(array, itemSize, normalized = false) {
    super(array instanceof Uint16Array ? array : new Uint16Array(array), itemSize, normalized);
  }
}

class Uint32BufferAttribute extends NeutralBufferAttribute {
  constructor(array, itemSize, normalized = false) {
    super(array instanceof Uint32Array ? array : new Uint32Array(array), itemSize, normalized);
  }
}

function captureCallSite() {
  const err = new Error();
  const stackLines = String(err.stack || '').split('\n');
  for (let i = 2; i < stackLines.length; i += 1) {
    const line = stackLines[i].trim();
    if (!line.includes('neutral-loader.mjs')) {
      return line.replace(/^at\s+/, '');
    }
  }
  return 'unknown_call_site';
}

/**
 * Creates a strict Proxy-guarded neutral Three.js shim for a specific asset entry.
 * Unknown API lookups throw `NeutralUnknownApiError` with `entryId` and `callSite`
 * instead of returning an empty Mesh or undefined stub.
 */
export function createNeutralThreeShim(entryId = 'unknown_entry') {
  const base = Object.freeze({
    BufferGeometry: NeutralBufferGeometry,
    BufferAttribute: NeutralBufferAttribute,
    Float32BufferAttribute,
    Uint16BufferAttribute,
    Uint32BufferAttribute,
    Vector3: NeutralVector3,
    Euler: NeutralEuler,
    Quaternion: NeutralQuaternion,
    Matrix4: NeutralMatrix4,
    Box3: NeutralBox3,
    Sphere: NeutralSphere,
  });

  return new Proxy(base, {
    get(target, prop, receiver) {
      if (typeof prop === 'symbol' || prop === 'then' || prop === '__esModule') {
        return Reflect.get(target, prop, receiver);
      }
      if (Object.prototype.hasOwnProperty.call(target, prop)) {
        return target[prop];
      }
      throw new NeutralUnknownApiError(entryId, String(prop), captureCallSite());
    },
  });
}

/**
 * Converts a raw voxel-mesh buffer (`{positions, normals, colors, uv?, indices}`)
 * as produced by the three `mastercraftPart1.js` landmark builders into a validated
 * `Primitive` via the strict neutral shim, enforcing disposal tracking.
 */
export function buildNeutralMonumentPrimitive(entryId, rawBuffer, options = {}) {
  const THREE = createNeutralThreeShim(entryId);
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(rawBuffer.positions);
  const scale = Number.isFinite(options.scale) ? options.scale : 1.0;
  const yShiftM = Number.isFinite(options.yShiftM) ? options.yShiftM : 0.0;

  if (Math.abs(scale - 1.0) > 1e-6 || yShiftM !== 0) {
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] *= scale;
      pos[i + 1] = pos[i + 1] * scale + yShiftM;
      pos[i + 2] *= scale;
    }
  }

  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  if (rawBuffer.normals) {
    geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(rawBuffer.normals), 3));
  }
  if (rawBuffer.colors) {
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(rawBuffer.colors), 3));
  }
  if (rawBuffer.uv) {
    geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(rawBuffer.uv), 2));
  }
  if (rawBuffer.indices) {
    const idxArr =
      rawBuffer.indices instanceof Uint16Array || rawBuffer.indices instanceof Uint32Array
        ? rawBuffer.indices
        : new Uint32Array(rawBuffer.indices);
    geo.setIndex(new THREE.BufferAttribute(idxArr, 1));
  }
  if (Array.isArray(options.groups)) {
    for (const g of options.groups) {
      geo.addGroup(g.start, g.count, g.materialIndex ?? 0);
    }
  }
  if (options.drawRange) {
    geo.setDrawRange(options.drawRange.start, options.drawRange.count);
  }
  geo.computeBoundingBox();
  geo.computeBoundingSphere();

  const primitive = geometryToPrimitive(geo, options.transform || null);
  return {
    entryId,
    geometry: geo,
    primitive,
    dispose() {
      geo.dispose();
    },
  };
}

/**
 * Statically inspects a pack file (read-only) for `THREE.<Member>` usages and verifies
 * every referenced symbol is in `ALLOWED_NEUTRAL_THREE_SYMBOLS`.
 */
export function inspectPackThreeSurface(repoRoot, relPath) {
  const fullPath = path.join(repoRoot, relPath);
  const src = fs.readFileSync(fullPath, 'utf8');
  const memberUses = new Set();
  const re = /\bTHREE\.([A-Za-z_$][\w$]*)/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    memberUses.add(m[1]);
  }
  const used = [...memberUses].sort();
  const unsupported = used.filter((sym) => !ALLOWED_NEUTRAL_THREE_SYMBOLS.has(sym));
  return {
    path: relPath,
    usedSymbols: used,
    unsupportedSymbols: unsupported,
    ok: unsupported.length === 0,
  };
}
