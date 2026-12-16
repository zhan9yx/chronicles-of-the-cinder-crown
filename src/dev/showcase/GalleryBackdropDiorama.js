/**
 * @file src/dev/showcase/GalleryBackdropDiorama.js
 * Lightweight static pre-baked diorama loader + pure-Three.js gradient sky dome
 * for asset-viewer.html.
 *
 * ZERO runtime procedural world generation: fetches and decodes the pre-baked
 * binary diorama (`public/art/gallery-diorama.bin`) ONCE, assembling exactly
 * 2 indexed merged vertex-colored meshes (terrain + flora/rocks) plus a
 * pure-Three.js vertex-colored sky dome with matching distance fog and
 * automatic large-building horizontal clearance scaling.
 */

import * as THREE from 'three';

export const GALLERY_DIORAMA_MAGIC = 0x31524447; // 'GDR1'
export const GALLERY_DIORAMA_VERSION = 1;
export const DEFAULT_CLEARING_FLOOR_Y = -0.025;

// Precomputed sRGB byte [0..255] -> linear float lookup table (IEC 61966-2-1)
const SRGB_TO_LINEAR_LUT = new Float32Array(256);
for (let i = 0; i < 256; i += 1) {
  const s = i / 255;
  SRGB_TO_LINEAR_LUT[i] = s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function align4(n) {
  return (n + 3) & ~3;
}

const _dioramaBufferCache = new Map();

function yieldToMainThread() {
  return new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

/**
 * Resolve static asset URL safely for BOTH local Vite dev (`localhost:1420`)
 * and GitHub Pages subpaths (`/chronicles-of-the-cinder-crown/asset-viewer.html`).
 */
export function resolveGalleryDioramaAssetUrl(fileName = 'gallery-diorama.bin', baseHref = null) {
  const cleanName = String(fileName || 'gallery-diorama.bin').replace(/^\/+/, '');
  const relPath = `./art/${cleanName}`;
  if (typeof baseHref === 'string' && baseHref.length > 0) {
    try {
      return new URL(relPath, baseHref).href;
    } catch (_err) {
      return relPath;
    }
  }
  if (typeof window !== 'undefined' && window.location?.href) {
    try {
      return new URL(relPath, window.location.href).href;
    } catch (_err) {
      return relPath;
    }
  }
  return relPath;
}

/**
 * Compute horizontal auto-clearance scaling when an exhibit exceeds the
 * 13m central radius so NO surrounding tree, rock, or hillside ever clips
 * into large landmark buildings (up to 24m+ span).
 */
export function computeDioramaAutoClearanceScale(horizontalRadiusM, clearingFloorY = DEFAULT_CLEARING_FLOOR_Y) {
  const r = Number(horizontalRadiusM) || 0;
  if (!Number.isFinite(r) || r <= 13.0) {
    return { scaleXZ: 1, scaleY: 1, offsetY: 0 };
  }
  const scaleXZ = Math.max(1, (r + 3.0) / 14.0);
  const scaleY = Math.min(1.28, 0.5 + 0.5 * scaleXZ);
  const offsetY = clearingFloorY * (1 - scaleY);
  return { scaleXZ, scaleY, offsetY };
}

/**
 * Decode the pre-baked GDR1 binary diorama buffer into typed prototype arrays
 * and deterministic placement records. Pure function (works in Node tests & browser).
 */
export function decodeGalleryDioramaBinary(arrayBuffer) {
  if (!(arrayBuffer instanceof ArrayBuffer) && !ArrayBuffer.isView(arrayBuffer)) {
    throw new TypeError('Expected ArrayBuffer or TypedArray for gallery diorama binary');
  }
  const bytes = ArrayBuffer.isView(arrayBuffer)
    ? new Uint8Array(arrayBuffer.buffer, arrayBuffer.byteOffset, arrayBuffer.byteLength)
    : new Uint8Array(arrayBuffer);

  if (bytes.byteLength < 32) {
    throw new RangeError('Gallery diorama binary truncated before header');
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const magic = view.getUint32(0, true);
  if (magic !== GALLERY_DIORAMA_MAGIC) {
    throw new Error(`Invalid gallery diorama magic: 0x${magic.toString(16)}`);
  }
  const version = view.getUint32(4, true);
  if (version !== GALLERY_DIORAMA_VERSION) {
    throw new Error(`Unsupported gallery diorama version: ${version}`);
  }

  const prototypeCount = view.getUint32(8, true);
  const placementCount = view.getUint32(12, true);
  const clearingFlatRadiusM = view.getFloat32(16, true);
  const obstacleClearRadiusM = view.getFloat32(20, true);
  const clearingFloorY = view.getFloat32(24, true);
  const outerRadiusM = view.getFloat32(28, true);

  let offset = 32;
  const prototypes = [];

  for (let p = 0; p < prototypeCount; p += 1) {
    if (offset + 40 > bytes.byteLength) {
      throw new RangeError(`Truncated prototype header at index ${p}`);
    }
    const vertexCount = view.getUint32(offset + 0, true);
    const indexCount = view.getUint32(offset + 4, true);
    const flags = view.getUint32(offset + 8, true);
    const kind = view.getUint32(offset + 12, true);
    const minX = view.getFloat32(offset + 16, true);
    const minY = view.getFloat32(offset + 20, true);
    const minZ = view.getFloat32(offset + 24, true);
    const maxX = view.getFloat32(offset + 28, true);
    const maxY = view.getFloat32(offset + 32, true);
    const maxZ = view.getFloat32(offset + 36, true);
    offset += 40;

    const isTerrain = (flags & 1) !== 0;
    const useU32 = (flags & 2) !== 0;

    const posByteLen = align4(vertexCount * 3 * 2);
    const normByteLen = align4(vertexCount * 3);
    const colByteLen = align4(vertexCount * 3);
    const idxByteLen = align4(indexCount * (useU32 ? 4 : 2));

    if (offset + posByteLen + normByteLen + colByteLen + idxByteLen > bytes.byteLength) {
      throw new RangeError(`Truncated prototype payload at index ${p}`);
    }

    const spanX = maxX - minX;
    const spanY = maxY - minY;
    const spanZ = maxZ - minZ;

    const positions = new Float32Array(vertexCount * 3);
    for (let i = 0; i < vertexCount; i += 1) {
      const o = i * 3;
      const bo = offset + o * 2;
      positions[o] = minX + (view.getUint16(bo, true) / 65535) * spanX;
      positions[o + 1] = minY + (view.getUint16(bo + 2, true) / 65535) * spanY;
      positions[o + 2] = minZ + (view.getUint16(bo + 4, true) / 65535) * spanZ;
    }
    offset += posByteLen;

    const normals = new Float32Array(vertexCount * 3);
    for (let i = 0; i < vertexCount * 3; i += 1) {
      const signed = view.getInt8(offset + i);
      normals[i] = signed / 127;
    }
    offset += normByteLen;

    const colorsLinear = new Float32Array(vertexCount * 3);
    for (let i = 0; i < vertexCount * 3; i += 1) {
      colorsLinear[i] = SRGB_TO_LINEAR_LUT[bytes[offset + i]];
    }
    offset += colByteLen;

    const indices = useU32 ? new Uint32Array(indexCount) : new Uint16Array(indexCount);
    if (useU32) {
      for (let i = 0; i < indexCount; i += 1) {
        indices[i] = view.getUint32(offset + i * 4, true);
      }
    } else {
      for (let i = 0; i < indexCount; i += 1) {
        indices[i] = view.getUint16(offset + i * 2, true);
      }
    }
    offset += idxByteLen;

    prototypes.push({
      vertexCount,
      indexCount,
      isTerrain,
      kind,
      bboxMin: [minX, minY, minZ],
      bboxMax: [maxX, maxY, maxZ],
      positions,
      normals,
      colorsLinear,
      indices,
    });
  }

  const placements = [];
  for (let i = 0; i < placementCount; i += 1) {
    if (offset + 28 > bytes.byteLength) {
      throw new RangeError(`Truncated placement table at index ${i}`);
    }
    const protoIdx = view.getUint32(offset + 0, true);
    const x = view.getFloat32(offset + 4, true);
    const y = view.getFloat32(offset + 8, true);
    const z = view.getFloat32(offset + 12, true);
    const rotY = view.getFloat32(offset + 16, true);
    const scale = view.getFloat32(offset + 20, true);
    const tintR = SRGB_TO_LINEAR_LUT[bytes[offset + 24]];
    const tintG = SRGB_TO_LINEAR_LUT[bytes[offset + 25]];
    const tintB = SRGB_TO_LINEAR_LUT[bytes[offset + 26]];
    offset += 28;

    placements.push({ protoIdx, x, y, z, rotY, scale, tint: [tintR, tintG, tintB] });
  }

  return {
    header: {
      magic,
      version,
      prototypeCount,
      placementCount,
      clearingFlatRadiusM,
      obstacleClearRadiusM,
      clearingFloorY,
      outerRadiusM,
    },
    prototypes,
    placements,
  };
}

/**
 * Assemble the decoded static diorama into exactly 2 indexed Three.js draw calls:
 *   1. Terrain + central sunlit clearing mesh (smooth normals, shadow receiver)
 *   2. Merged trees, shrubs, mossy boulders, and meadow flora mesh (crisp voxel normals)
 */
export function buildDioramaMeshesFromDecoded(decoded) {
  const { header, prototypes, placements } = decoded;
  const terrainProto = prototypes[0];
  if (!terrainProto) {
    throw new Error('Decoded gallery diorama contains no terrain prototype');
  }

  const group = new THREE.Group();
  group.name = 'gallery_baked_natural_diorama';

  // Draw Call 1: Sunlit clearing & rolling procedural countryside terrain
  const terrainGeo = new THREE.BufferGeometry();
  terrainGeo.setAttribute('position', new THREE.BufferAttribute(terrainProto.positions, 3));
  terrainGeo.setAttribute('normal', new THREE.BufferAttribute(terrainProto.normals, 3));
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(terrainProto.colorsLinear, 3));
  terrainGeo.setIndex(new THREE.BufferAttribute(terrainProto.indices, 1));
  terrainGeo.computeBoundingBox();
  terrainGeo.computeBoundingSphere();

  const terrainMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.94,
    metalness: 0.0,
    flatShading: false,
  });

  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.name = 'diorama_terrain';
  terrainMesh.receiveShadow = true;
  terrainMesh.castShadow = false;
  group.add(terrainMesh);

  // Draw Call 2: Single merged indexed BufferGeometry for all baked flora, trees, shrubs & mossy rocks
  let totalPropVerts = 0;
  let totalPropIndices = 0;
  for (let i = 0; i < placements.length; i += 1) {
    const proto = prototypes[placements[i].protoIdx];
    if (!proto) continue;
    totalPropVerts += proto.vertexCount;
    totalPropIndices += proto.indexCount;
  }

  let propsGeo = null;
  let propsMat = null;
  let propsMesh = null;

  if (totalPropVerts > 0 && totalPropIndices > 0) {
    const mergedPos = new Float32Array(totalPropVerts * 3);
    const mergedNorm = new Float32Array(totalPropVerts * 3);
    const mergedCol = new Float32Array(totalPropVerts * 3);
    const mergedIdx =
      totalPropVerts > 65535 ? new Uint32Array(totalPropIndices) : new Uint16Array(totalPropIndices);

    let vCursor = 0;
    let iCursor = 0;

    for (let pIdx = 0; pIdx < placements.length; pIdx += 1) {
      const pl = placements[pIdx];
      const proto = prototypes[pl.protoIdx];
      if (!proto) continue;

      const cosY = Math.cos(pl.rotY);
      const sinY = Math.sin(pl.rotY);
      const s = pl.scale;
      const px = pl.x;
      const py = pl.y;
      const pz = pl.z;
      const tR = pl.tint[0];
      const tG = pl.tint[1];
      const tB = pl.tint[2];

      const srcPos = proto.positions;
      const srcNorm = proto.normals;
      const srcCol = proto.colorsLinear;
      const vCount = proto.vertexCount;

      for (let v = 0; v < vCount; v += 1) {
        const so = v * 3;
        const dst = (vCursor + v) * 3;
        const lx = srcPos[so] * s;
        const ly = srcPos[so + 1] * s;
        const lz = srcPos[so + 2] * s;

        mergedPos[dst] = px + lx * cosY + lz * sinY;
        mergedPos[dst + 1] = py + ly;
        mergedPos[dst + 2] = pz - lx * sinY + lz * cosY;

        const nx = srcNorm[so];
        const ny = srcNorm[so + 1];
        const nz = srcNorm[so + 2];
        mergedNorm[dst] = nx * cosY + nz * sinY;
        mergedNorm[dst + 1] = ny;
        mergedNorm[dst + 2] = -nx * sinY + nz * cosY;

        mergedCol[dst] = srcCol[so] * tR;
        mergedCol[dst + 1] = srcCol[so + 1] * tG;
        mergedCol[dst + 2] = srcCol[so + 2] * tB;
      }

      const srcIdx = proto.indices;
      const iCount = proto.indexCount;
      for (let k = 0; k < iCount; k += 1) {
        mergedIdx[iCursor + k] = vCursor + srcIdx[k];
      }

      vCursor += vCount;
      iCursor += iCount;
    }

    propsGeo = new THREE.BufferGeometry();
    propsGeo.setAttribute('position', new THREE.BufferAttribute(mergedPos, 3));
    propsGeo.setAttribute('normal', new THREE.BufferAttribute(mergedNorm, 3));
    propsGeo.setAttribute('color', new THREE.BufferAttribute(mergedCol, 3));
    propsGeo.setIndex(new THREE.BufferAttribute(mergedIdx, 1));
    propsGeo.computeBoundingBox();
    propsGeo.computeBoundingSphere();

    propsMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.86,
      metalness: 0.02,
      flatShading: false,
      side: THREE.DoubleSide,
    });

    propsMesh = new THREE.Mesh(propsGeo, propsMat);
    propsMesh.name = 'diorama_flora_and_rocks';
    propsMesh.castShadow = true;
    propsMesh.receiveShadow = true;
    group.add(propsMesh);
  }

  const drawCalls = propsMesh ? 2 : 1;
  const totalVertices = terrainProto.vertexCount + totalPropVerts;
  const totalTriangles = Math.floor((terrainProto.indexCount + totalPropIndices) / 3);

  function dispose() {
    terrainGeo.dispose();
    terrainMat.dispose();
    if (propsGeo) propsGeo.dispose();
    if (propsMat) propsMat.dispose();
  }

  return {
    group,
    terrainMesh,
    propsMesh,
    stats: {
      drawCalls,
      vertices: totalVertices,
      triangles: totalTriangles,
      clearingFlatRadiusM: header.clearingFlatRadiusM,
      obstacleClearRadiusM: header.obstacleClearRadiusM,
      clearingFloorY: header.clearingFloorY,
      outerRadiusM: header.outerRadiusM,
    },
    dispose,
  };
}

/**
 * Pure-Three.js vertex-colored Gradient Sky Dome (zero custom shaders, zero postprocessing).
 * Smoothly blends zenith -> mid-sky -> sunlit horizon -> soft ground bounce + gentle sun glow.
 */
export function createGradientSkyDome(radius = 230) {
  const geo = new THREE.SphereGeometry(radius, 32, 20);
  const posAttr = geo.getAttribute('position');
  const colArr = new Float32Array(posAttr.count * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(colArr, 3));

  const mat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    vertexColors: true,
    side: THREE.BackSide,
    fog: false,
    depthWrite: false,
    toneMapped: false,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'gallery_gradient_sky_dome';
  mesh.frustumCulled = false;
  mesh.renderOrder = -100;

  const cZenith = new THREE.Color();
  const cMid = new THREE.Color();
  const cHorizon = new THREE.Color();
  const cGround = new THREE.Color();
  const cSunGlow = new THREE.Color();
  const cOut = new THREE.Color();
  const vDir = new THREE.Vector3();
  const sunDir = new THREE.Vector3(0.45, 0.72, 0.52).normalize();
  let lastPresetSignature = '';

  function updateColors(preset) {
    const sunPos = Array.isArray(preset?.sunPos) && preset.sunPos.length === 3 ? preset.sunPos : null;
    const sig = `${preset?.id || ''}|${preset?.skyZenith ?? ''}|${preset?.skyMid ?? ''}|${preset?.skyHorizon ?? ''}|${preset?.skyGround ?? ''}|${preset?.skySunGlow ?? ''}|${preset?.skySunGlowStrength ?? ''}|${sunPos ? sunPos.join(',') : ''}`;
    if (sig === lastPresetSignature) return;
    lastPresetSignature = sig;

    cZenith.setHex(preset?.skyZenith ?? 0x6db3ee);
    cMid.setHex(preset?.skyMid ?? 0xa5d5fa);
    cHorizon.setHex(preset?.skyHorizon ?? 0xd9eeff);
    cGround.setHex(preset?.skyGround ?? 0xafc598);
    cSunGlow.setHex(preset?.skySunGlow ?? preset?.sunColor ?? 0xfff4d8);
    const sunGlowStrength = Number(preset?.skySunGlowStrength ?? 0.22);

    if (Array.isArray(preset?.sunPos) && preset.sunPos.length === 3) {
      sunDir.set(preset.sunPos[0], preset.sunPos[1], preset.sunPos[2]).normalize();
    }

    const colAttr = geo.getAttribute('color');
    for (let i = 0; i < posAttr.count; i += 1) {
      vDir.fromBufferAttribute(posAttr, i).normalize();
      const y = vDir.y;

      if (y >= 0) {
        const t = Math.pow(clamp(y, 0, 1), 0.62);
        if (t < 0.45) {
          cOut.copy(cHorizon).lerp(cMid, t / 0.45);
        } else {
          cOut.copy(cMid).lerp(cZenith, (t - 0.45) / 0.55);
        }
      } else {
        const b = clamp(-y * 3.4, 0, 1);
        cOut.copy(cHorizon).lerp(cGround, b);
      }

      if (sunGlowStrength > 0 && y > -0.15) {
        const dot = Math.max(0, vDir.dot(sunDir));
        const halo = Math.pow(dot, 6) * sunGlowStrength;
        if (halo > 0.002) {
          cOut.lerp(cSunGlow, clamp(halo, 0, 0.65));
        }
      }

      colAttr.setXYZ(i, cOut.r, cOut.g, cOut.b);
    }
    colAttr.needsUpdate = true;
  }

  function dispose() {
    geo.dispose();
    mat.dispose();
  }

  return { mesh, updateColors, dispose };
}

/**
 * Runtime controller mounting the gradient sky dome, matching distance fog,
 * and lazily-fetched pre-baked static diorama into a Three.js scene.
 */
export class GalleryBackdropDiorama {
  constructor(scene, initialPreset = null) {
    this.scene = scene;
    this.enabled = true;
    this.userOverride = null;
    this.activePreset = initialPreset;
    this.clearance = { scaleXZ: 1, scaleY: 1, offsetY: 0 };
    this.loaded = false;
    this.loadingPromise = null;
    this.dioramaBuilt = null;
    this.disposed = false;

    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'gallery_backdrop_diorama_root';
    this.scene.add(this.rootGroup);

    this.skyDome = createGradientSkyDome(230);
    this.scene.add(this.skyDome.mesh);

    if (initialPreset) {
      this.applyLightPreset(initialPreset, { respectUserOverride: false });
    }
  }

  isDioramaVisible() {
    return Boolean(this.enabled && this.dioramaBuilt && this.rootGroup.visible);
  }

  async load(assetUrl = null, options = {}) {
    if (this.loaded && this.dioramaBuilt) return this.dioramaBuilt.stats;
    if (this.loadingPromise) return this.loadingPromise;

    const baseUrl = assetUrl || resolveGalleryDioramaAssetUrl('gallery-diorama.bin');
    const versionHash = typeof options?.versionHash === 'string' ? options.versionHash.trim() : '';
    const url = versionHash && !baseUrl.includes('?') ? `${baseUrl}?v=${encodeURIComponent(versionHash)}` : baseUrl;
    const cache = versionHash && options?.cache ? options.cache : null;
    const yieldWork = options?.yieldWork !== false;
    this.loadingPromise = (async () => {
      let bufPromise = _dioramaBufferCache.get(url);
      if (!bufPromise) {
        bufPromise = (async () => {
          if (cache && typeof cache.fetchCachedArrayBuffer === 'function') {
            return cache.fetchCachedArrayBuffer(url, { prunePrefix: 'gallery-diorama' });
          }
          const resp = await fetch(url);
          if (!resp.ok) {
            throw new Error(`Failed to fetch baked gallery diorama (${resp.status}): ${url}`);
          }
          return resp.arrayBuffer();
        })().catch((err) => {
          _dioramaBufferCache.delete(url);
          throw err;
        });
        _dioramaBufferCache.set(url, bufPromise);
      }
      const buf = await bufPromise;
      if (this.disposed) return null;
      if (yieldWork) await yieldToMainThread();
      if (this.disposed) return null;
      const decoded = decodeGalleryDioramaBinary(buf);
      if (yieldWork) await yieldToMainThread();
      if (this.disposed) return null;
      const built = buildDioramaMeshesFromDecoded(decoded);
      if (this.disposed) {
        built.dispose();
        return null;
      }
      this.dioramaBuilt = built;
      this.loaded = true;
      this.rootGroup.add(built.group);
      this._syncTransformAndFog();
      this._syncVisibility();
      return built.stats;
    })().catch((err) => {
      console.warn('[GalleryBackdropDiorama] Could not mount pre-baked diorama:', err);
      this.loadingPromise = null;
      return null;
    });

    return this.loadingPromise;
  }

  setEnabled(enabled, { isUserAction = false } = {}) {
    this.enabled = Boolean(enabled);
    if (isUserAction) {
      this.userOverride = this.enabled;
    }
    this._syncVisibility();
    this._syncTransformAndFog();
  }

  applyLightPreset(preset, { respectUserOverride = false } = {}) {
    this.activePreset = preset;
    if (preset) {
      this.skyDome.updateColors(preset);
      const presetDefault = preset.showDioramaDefault !== false;
      if (!respectUserOverride || this.userOverride === null) {
        this.enabled = presetDefault;
      }
    }
    this._syncVisibility();
    this._syncTransformAndFog();
  }

  applyExhibitClearance(sizeVec3) {
    const sx = Number(sizeVec3?.x) || 0;
    const sz = Number(sizeVec3?.z) || 0;
    const horizontalRadiusM = Math.hypot(sx * 0.5, sz * 0.5);
    const floorY = this.dioramaBuilt?.stats?.clearingFloorY ?? DEFAULT_CLEARING_FLOOR_Y;
    this.clearance = computeDioramaAutoClearanceScale(horizontalRadiusM, floorY);
    this._syncTransformAndFog();
    return this.clearance;
  }

  _syncVisibility() {
    this.rootGroup.visible = Boolean(this.enabled);
    const skyScale = Math.max(1, this.clearance.scaleXZ);
    this.skyDome.mesh.scale.setScalar(skyScale);
  }

  _syncTransformAndFog() {
    const { scaleXZ, scaleY, offsetY } = this.clearance;
    this.rootGroup.scale.set(scaleXZ, scaleY, scaleXZ);
    this.rootGroup.position.set(0, offsetY, 0);

    const p = this.activePreset;
    if (!p) return;

    const fogHex = p.fogColor ?? p.skyHorizon ?? p.bg ?? 0xd6ecfd;
    const baseNear = Number(p.fogNear ?? 46);
    const baseFar = Number(p.fogFar ?? 138);
    const fogScale = Math.max(1, scaleXZ);

    if (this.enabled) {
      if (!this.scene.fog || !(this.scene.fog instanceof THREE.Fog)) {
        this.scene.fog = new THREE.Fog(fogHex, baseNear * fogScale, baseFar * fogScale);
      } else {
        this.scene.fog.color.setHex(fogHex);
        this.scene.fog.near = baseNear * fogScale;
        this.scene.fog.far = baseFar * fogScale;
      }
    } else {
      // Clean studio fogless backdrop in neutral studio mode when natural scene is toggled off
      this.scene.fog = null;
    }
  }

  dispose() {
    this.disposed = true;
    if (this.dioramaBuilt) {
      this.rootGroup.remove(this.dioramaBuilt.group);
      this.dioramaBuilt.dispose();
      this.dioramaBuilt = null;
    }
    this.scene.remove(this.rootGroup);
    this.scene.remove(this.skyDome.mesh);
    this.skyDome.dispose();
  }
}
