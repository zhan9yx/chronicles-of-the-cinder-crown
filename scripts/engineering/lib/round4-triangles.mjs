import fs from 'node:fs';
import { Matrix3, Matrix4 } from 'three';
import { prepareRound4FoliageCutout } from './round4-foliage.mjs';
import { linearToSrgb, loadRound4Glb, resolveRound4Glb } from './round4-glb.mjs';
import { round4ViewmodelRole } from './round4-replay-data.mjs';
import { deriveOwnerNumericId, ownerNumericIdToRgb } from './v5-preview/palette.mjs';

export const ROUND4_TRIANGLE_BYTES = 116;
export const V5_TRIANGLE_BYTES = 368;
export const V5_MAT_FLAGS = Object.freeze({
  SURFACE_ARRAY_V2: 1 << 0,
  SURFACE_ARRAY_V1_TERRAIN: 1 << 1,
  CAST_SHADOW: 1 << 2,
  DOUBLE_SIDED: 1 << 3,
  SURFACE_ARRAY_V1_CAPITAL: 1 << 4,
  INTERIOR_ARRAY_V1: 1 << 5,
});
const FLOATS_PER_TRIANGLE = ROUND4_TRIANGLE_BYTES / 4;
const V5_WORDS_PER_TRIANGLE = V5_TRIANGLE_BYTES / 4;
const BETWEEN = 1.12;
const DEFAULT_GLB_CACHE_CAPACITY = 512;

const COLOR_LUT_MAX = 4096;
const SRGB_TO_LIN_LUT = new Float32Array(COLOR_LUT_MAX + 1);
const LIN_TO_SRGB_LUT = new Float32Array(COLOR_LUT_MAX + 1);
for (let i = 0; i <= COLOR_LUT_MAX; i += 1) {
  const x = i / COLOR_LUT_MAX;
  SRGB_TO_LIN_LUT[i] = x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  LIN_TO_SRGB_LUT[i] = x <= 0.0031308 ? x * 12.92 : 1.055 * (x ** (1 / 2.4)) - 0.055;
}

function srgbFloatToLinear(c) {
  if (c <= 0) return 0;
  if (c >= 1) return 1;
  const f = c * COLOR_LUT_MAX;
  const idx = f | 0;
  const frac = f - idx;
  const a = SRGB_TO_LIN_LUT[idx];
  return a + (SRGB_TO_LIN_LUT[idx + 1] - a) * frac;
}

function linearToSrgbFast(c) {
  if (c <= 0) return 0;
  if (c >= 1) return 1;
  const f = c * COLOR_LUT_MAX;
  const idx = f | 0;
  const frac = f - idx;
  const a = LIN_TO_SRGB_LUT[idx];
  return a + (LIN_TO_SRGB_LUT[idx + 1] - a) * frac;
}

function ensurePrimitiveAabb(primitive) {
  if (primitive._aabb !== undefined) return primitive._aabb;
  const pos = primitive.positions;
  if (!pos || pos.length < 3) {
    primitive._aabb = null;
    return null;
  }
  let minX = pos[0], minY = pos[1], minZ = pos[2];
  let maxX = minX, maxY = minY, maxZ = minZ;
  for (let i = 3; i < pos.length; i += 3) {
    const x = pos[i], y = pos[i + 1], z = pos[i + 2];
    if (x < minX) minX = x; else if (x > maxX) maxX = x;
    if (y < minY) minY = y; else if (y > maxY) maxY = y;
    if (z < minZ) minZ = z; else if (z > maxZ) maxZ = z;
  }
  primitive._aabb = [minX, minY, minZ, maxX, maxY, maxZ];
  return primitive._aabb;
}

function isAabbOutsideFrustum(aabb, e, frustum) {
  if (!aabb) return false;
  const minX = aabb[0], minY = aabb[1], minZ = aabb[2];
  const maxX = aabb[3], maxY = aabb[4], maxZ = aabb[5];
  const eyeX = frustum.eye[0], eyeY = frustum.eye[1], eyeZ = frustum.eye[2];
  const fwdX = frustum.forward[0], fwdY = frustum.forward[1], fwdZ = frustum.forward[2];
  const rX = frustum.matrix[0], rY = frustum.matrix[1], rZ = frustum.matrix[2];
  const uX = frustum.matrix[4], uY = frustum.matrix[5], uZ = frustum.matrix[6];
  const near = frustum.near, far = frustum.far, tanX = frustum.tanX, tanY = frustum.tanY;
  let mask = 63;
  for (let c = 0; c < 8; c += 1) {
    const px = (c & 1) ? maxX : minX;
    const py = (c & 2) ? maxY : minY;
    const pz = (c & 4) ? maxZ : minZ;
    const wx = e[0] * px + e[4] * py + e[8] * pz + e[12];
    const wy = e[1] * px + e[5] * py + e[9] * pz + e[13];
    const wz = e[2] * px + e[6] * py + e[10] * pz + e[14];
    const dx = wx - eyeX;
    const dy = wy - eyeY;
    const dz = wz - eyeZ;
    const depth = dx * fwdX + dy * fwdY + dz * fwdZ;
    const across = dx * rX + dy * rY + dz * rZ;
    const up = dx * uX + dy * uY + dz * uZ;
    const clampedDepth = depth > near ? depth : near;
    const halfWidth = clampedDepth * tanX;
    const halfHeight = clampedDepth * tanY;
    mask &= (depth < near ? 1 : 0) | (depth > far ? 2 : 0)
      | (across < -halfWidth ? 4 : 0) | (across > halfWidth ? 8 : 0)
      | (up < -halfHeight ? 16 : 0) | (up > halfHeight ? 32 : 0);
    if (mask === 0) return false;
  }
  return mask !== 0;
}

function arrayFromRef(binary, ref, Type = Float32Array) {
  if (!ref || ref.count === 0) return null;
  if (!Number.isInteger(ref.count) || !Number.isInteger(ref.off) || ref.count < 0 || ref.off < 0
      || ref.off % 4 || ref.off + ref.count * 4 > binary.length) {
    throw new Error(`Invalid world dump binary span ${JSON.stringify(ref)}`);
  }
  return new Type(binary.buffer, binary.byteOffset + ref.off, ref.count);
}

export function matrixFromGodot12(values, offset = 0) {
  if (!values || values.length < offset + 12) throw new Error('Missing Godot Transform3D instance matrix');
  return new Matrix4().set(
    values[offset], values[offset + 3], values[offset + 6], values[offset + 9],
    values[offset + 1], values[offset + 4], values[offset + 7], values[offset + 10],
    values[offset + 2], values[offset + 5], values[offset + 8], values[offset + 11],
    0, 0, 0, 1,
  );
}

export function categoryOf(record, material = {}) {
  if (round4ViewmodelRole(record)) return 6;
  const { category, tag } = record;
  const kind = material.shaderKind;
  if (kind === 'water' || kind === 'waterfall' || tag === 'water' || tag === 'waterfall' || category === 'water') return 1;
  if (kind === 'horizon_v5' || tag === 'horizon' || category === 'horizon') return 3;
  if (kind === 'terrain_v5' || tag === 'terrain' || category === 'terrain') return 2;
  if (kind === 'foliage_card' || tag === 'foliage_card' || ['foliage', 'flora'].includes(category)) return 4;
  if (kind === 'cobble' && material.matId === 2) return 5;
  if (category === 'surface_patch' || tag === 'surface_patch') return 5;
  if (['road', 'paving'].includes(category) || /(?:road|street)[_-]?(?:surface|paving|mesh|ribbon)/i.test(record.name ?? '')) return 5;
  if (['building', 'landmark', 'masonry', 'capital_outer', 'pilot_building', 'pilot_building_v5'].includes(category)) return 7;
  if (category === 'sky') return 8;
  return 0;
}

function unpackSurface(binary, surf, manifest) {
  const { mat: info } = surf;
  const def = manifest?.materials?.[surf.material_key] ?? manifest?.[surf.material_key];
  const roles = [def?.shader_role, def?.source_role, surf.color_source];
  const usesBakedColor = roles.some((role) => /textured|baked/.test(role ?? ''));
  const isShaderColor = ['terrain_v5', 'horizon_v5', 'cobble', 'terrain', 'foliage_card'].includes(info?.shaderKind);
  const positions = arrayFromRef(binary, surf.pos);
  const colors = arrayFromRef(binary, surf.col);
  const usesColor = colors && (info?.use_vcol !== false || usesBakedColor || isShaderColor);
  const color = info?.color ?? def?.params?.color;
  if (!color && !usesColor) throw new Error(`No albedo data for ${surf.material_key}`);
  return {
    positions,
    normals: arrayFromRef(binary, surf.nrm),
    indices: arrayFromRef(binary, surf.idx, Uint32Array),
    material: {
      color: usesColor && isShaderColor ? [1, 1, 1] : (color ?? [1, 1, 1]),
      vertexColors: usesColor ? colors : null,
      emission: Math.max(0, ...(info?.emission ?? def?.emission ?? def?.params?.emission ?? [])),
    },
  };
}

function wrap(value, mode = 10497) {
  if (mode === 33071) return Math.max(0, Math.min(1, value));
  if (mode === 33648) return Math.abs(((value + 1) % 2 + 2) % 2 - 1);
  return value - Math.floor(value);
}

function texturePixel(texture, u, v) {
  const x = Math.min(texture.width - 1, Math.floor(wrap(u, texture.sampler.wrapS) * texture.width));
  const y = Math.min(texture.height - 1, Math.floor(wrap(v, texture.sampler.wrapT) * texture.height));
  return 4 * (y * texture.width + x);
}

function triangleUVs(uv, i, centerU, centerV, transform, target) {
  // Sample on the face side of atlas borders, where a voxel's stored texels actually lie.
  let u = uv[2 * i] * 0.98 + centerU * 0.02;
  let v = uv[2 * i + 1] * 0.98 + centerV * 0.02;
  if (transform) {
    const us = u * (transform.scale?.[0] ?? 1);
    const vs = v * (transform.scale?.[1] ?? 1);
    const angle = transform.rotation ?? 0;
    u = us * Math.cos(angle) - vs * Math.sin(angle) + (transform.offset?.[0] ?? 0);
    v = us * Math.sin(angle) + vs * Math.cos(angle) + (transform.offset?.[1] ?? 0);
  }
  target[0] = u;
  target[1] = v;
}

function planeMask(x, y, z, camera) {
  const { eye, matrix, near, far, forward, tanX, tanY } = camera;
  const dx = x - eye[0];
  const dy = y - eye[1];
  const dz = z - eye[2];
  const depth = dx * forward[0] + dy * forward[1] + dz * forward[2];
  const across = dx * matrix[0] + dy * matrix[1] + dz * matrix[2];
  const up = dx * matrix[4] + dy * matrix[5] + dz * matrix[6];
  const halfWidth = Math.max(near, depth) * tanX;
  const halfHeight = Math.max(near, depth) * tanY;
  return (depth < near ? 1 : 0) | (depth > far ? 2 : 0)
    | (across < -halfWidth ? 4 : 0) | (across > halfWidth ? 8 : 0)
    | (up < -halfHeight ? 16 : 0) | (up > halfHeight ? 32 : 0);
}

function transformedVertices(triangle, positions, indices, matrix, camera) {
  const e = matrix.elements;
  let mask = 63;
  for (let corner = 0; corner < 3; corner += 1) {
    const start = indices[corner] * 3;
    const px = positions[start];
    const py = positions[start + 1];
    const pz = positions[start + 2];
    const x = e[0] * px + e[4] * py + e[8] * pz + e[12];
    const y = e[1] * px + e[5] * py + e[9] * pz + e[13];
    const z = e[2] * px + e[6] * py + e[10] * pz + e[14];
    mask &= planeMask(x, y, z, camera);
    triangle[corner * 9] = x;
    triangle[corner * 9 + 1] = y;
    triangle[corner * 9 + 2] = z;
  }
  return mask;
}

function faceNormal(triangle, out) {
  const ax = triangle[9] - triangle[0];
  const ay = triangle[10] - triangle[1];
  const az = triangle[11] - triangle[2];
  const bx = triangle[18] - triangle[0];
  const by = triangle[19] - triangle[1];
  const bz = triangle[20] - triangle[2];
  out[0] = ay * bz - az * by;
  out[1] = az * bx - ax * bz;
  out[2] = ax * by - ay * bx;
}

function writeNormal(triangle, offset, normals, i, matrix, flatNormal) {
  const x = normals?.[3 * i];
  const y = normals?.[3 * i + 1];
  const z = normals?.[3 * i + 2];
  const nx = normals ? matrix[0] * x + matrix[3] * y + matrix[6] * z : flatNormal[0];
  const ny = normals ? matrix[1] * x + matrix[4] * y + matrix[7] * z : flatNormal[1];
  const nz = normals ? matrix[2] * x + matrix[5] * y + matrix[8] * z : flatNormal[2];
  const invLength = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
  triangle[offset] = nx * invLength;
  triangle[offset + 1] = ny * invLength;
  triangle[offset + 2] = nz * invLength;
}

function colorAndEmission(triangle, material, indices, colorStride, tint, glb, tmpUV) {
  const { uv, texture, emissionTexture, vertexColors, color, textureTransform } = material;
  const centerU = uv ? (uv[indices[0] * 2] + uv[indices[1] * 2] + uv[indices[2] * 2]) / 3 : 0;
  const centerV = uv ? (uv[indices[0] * 2 + 1] + uv[indices[1] * 2 + 1] + uv[indices[2] * 2 + 1]) / 3 : 0;
  let coverage = 0;
  let mask = 0;
  for (let corner = 0; corner < 3; corner += 1) {
    const index = indices[corner];
    if (uv) triangleUVs(uv, index, centerU, centerV, textureTransform, tmpUV);
    const pixel = texture && uv ? texturePixel(texture, ...tmpUV) : -1;
    let ao = 1;
    if (pixel >= 0 && material.albedoAo) ao -= (1 - texture.rgba[pixel + 3] / 255) * 0.18;
    const alpha = pixel >= 0 && !material.albedoAo ? texture.rgba[pixel + 3] / 255 : 1;
    coverage += alpha * (material.alpha ?? 1) * (colorStride === 4 ? vertexColors[4 * index + 3] : 1);
    if (emissionTexture && uv) {
      const emOffset = texturePixel(emissionTexture, ...tmpUV);
      mask += emissionTexture.rgba[emOffset + 1] / 255;
    }
    for (let c = 0; c < 3; c += 1) {
      const sampled = pixel < 0 ? 1 : texture.rgba[pixel + c] / 255;
      const vertex = vertexColors ? vertexColors[colorStride * index + c] : 1;
      const vertexSrgb = glb ? linearToSrgb(vertex) : vertex;
      triangle[corner * 9 + 6 + c] = Math.max(0, Math.min(1, sampled * color[c] * vertexSrgb * tint[c] * ao));
    }
  }
  if (material.alphaMode === 'MASK' && coverage / 3 < material.alphaCutoff) return false;
  triangle[27] = material.emission + mask * (2 / 3);
  return true;
}

function triangleWriter(fd, camera, aspect) {
  const block = new ArrayBuffer(ROUND4_TRIANGLE_BYTES * 8192);
  const floats = new Float32Array(block);
  const uints = new Uint32Array(block);
  const buffer = Buffer.from(block);
  const triangle = new Float32Array(FLOATS_PER_TRIANGLE);
  const indices = new Uint32Array(3);
  const tmpUV = [0, 0];
  const flatNormal = [0, 0, 0];
  const tanY = Math.tan(camera.fov * Math.PI / 360) * BETWEEN;
  const frustum = { ...camera, tanY, tanX: tanY * aspect };
  const counts = { written: 0, clipped: 0, alphaDiscarded: 0, categories: Array(9).fill(0) };
  let offset = 0;

  const flush = () => {
    const length = offset * 4;
    let done = 0;
    while (done < length) done += fs.writeSync(fd, buffer, done, length - done);
    offset = 0;
  };

  function write(primitive, matrix, category, tint = [1, 1, 1], glb = false) {
    const { positions, normals, indices: primIndices, material } = primitive;
    if (!positions || positions.length % 3) throw new Error('Missing or malformed triangle positions');
    const points = positions.length / 3;
    const n = primIndices?.length ?? points;
    if (n % 3) throw new Error('Non-triangular surface data');
    const normalMatrix = new Matrix3().getNormalMatrix(matrix).elements;
    const colorStride = material.vertexColors ? material.vertexColors.length / points : 0;
    if (colorStride && colorStride !== 3 && colorStride !== 4) throw new Error('Malformed vertex colors');
    const invert = glb === (matrix.determinant() < 0);
    for (let i = 0; i < n; i += 3) {
      indices[0] = primIndices?.[i] ?? i;
      indices[1] = primIndices?.[i + (invert ? 2 : 1)] ?? i + (invert ? 2 : 1);
      indices[2] = primIndices?.[i + (invert ? 1 : 2)] ?? i + (invert ? 1 : 2);
      if (indices[0] >= points || indices[1] >= points || indices[2] >= points) throw new Error('Vertex index is outside its buffer');
      if (transformedVertices(triangle, positions, indices, matrix, frustum)) {
        counts.clipped += 1;
        continue;
      }
      if (!normals) faceNormal(triangle, flatNormal);
      for (let corner = 0; corner < 3; corner += 1) {
        writeNormal(triangle, 9 * corner + 3, normals, indices[corner], normalMatrix, flatNormal);
      }
      if (!colorAndEmission(triangle, material, indices, colorStride, tint, glb, tmpUV)) {
        counts.alphaDiscarded += 1;
        continue;
      }
      floats.set(triangle, offset);
      uints[offset + 28] = category;
      offset += FLOATS_PER_TRIANGLE;
      if (offset === floats.length) flush();
      counts.written += 1;
      counts.categories[category] += 1;
    }
  }

  return { write, flush, counts };
}

function forEachInstance(binary, record, visit) {
  const transforms = arrayFromRef(binary, record.xforms);
  if (!transforms || transforms.length !== record.count * 12) throw new Error(`Missing instance matrices for ${record.name ?? record.asset_id}`);
  const rgba = arrayFromRef(binary, record.instance_custom?.colors_rgba_ref ?? record.cols_rgba);
  const rgb = arrayFromRef(binary, record.cols);
  for (let i = 0; i < record.count; i += 1) {
    const offset = i * (rgba ? 4 : 3);
    const color = rgba ?? rgb;
    const tint = color ? [color[offset], color[offset + 1], color[offset + 2]] : [1, 1, 1];
    visit(matrixFromGodot12(transforms, i * 12), tint, i);
  }
}

export function writeRound4Triangles(entry, binary, fd, repoRoot, camera, aspect, opts = {}) {
  const { dump } = entry;
  const writer = triangleWriter(fd, camera, aspect);
  const { material_manifest: manifest } = dump;
  const viewmodelRoles = { hand: 0, weapon: 0 };
  let foliageCutoutInstances = 0;
  for (const mesh of dump.array_meshes) {
    const matrix = matrixFromGodot12(mesh.xform);
    const before = writer.counts.written;
    for (const surf of mesh.surfaces) {
      writer.write(unpackSurface(binary, surf, manifest), matrix, categoryOf(mesh, surf.mat));
    }
    const role = round4ViewmodelRole(mesh);
    if (role) viewmodelRoles[role] += writer.counts.written - before;
  }
  for (const batch of dump.multimeshes ?? []) {
    const surfaces = batch.surfaces.map((surf) => {
      const primitive = unpackSurface(binary, surf, manifest);
      const category = categoryOf(batch, surf.mat);
      const definition = (manifest?.materials ?? manifest)?.[surf.material_key];
      const cutout = category === 4 && prepareRound4FoliageCutout(primitive, arrayFromRef(binary, surf.uv), definition);
      return { primitive, category, cutout };
    });
    const hasCutout = surfaces.some((surface) => surface.cutout);
    const customData = hasCutout && arrayFromRef(binary, batch.instance_custom?.bin_ref ?? batch.custom_data);
    const customStride = batch.instance_custom?.stride ?? 4;
    if (customData && customData.length !== batch.count * customStride) {
      throw new Error(`Malformed ground-cover instance data for ${batch.name}`);
    }
    forEachInstance(binary, batch, (matrix, tint, instance) => {
      for (const { primitive, category, cutout } of surfaces) {
        if (cutout) {
          const geometry = cutout(customData?.[instance * customStride] ?? 0);
          writer.write(geometry, matrix, category, tint.map(linearToSrgb));
        } else {
          writer.write(primitive, matrix, category, tint);
        }
      }
      if (hasCutout) foliageCutoutInstances += 1;
    });
  }

  const cache = opts.glbCache instanceof Map ? opts.glbCache : new Map();
  const maxCache = opts.glbCacheCapacity ?? DEFAULT_GLB_CACHE_CAPACITY;
  const tmpMat4 = new Matrix4();
  const drawAsset = (record, matrix, tint) => {
    const file = resolveRound4Glb(record, repoRoot);
    const lod = record.lod ?? record.lod_index ?? 0;
    const key = `${file}#${lod}`;
    if (!cache.has(key)) {
      if (cache.size >= maxCache) cache.delete(cache.keys().next().value);
      const prims = loadRound4Glb(file, lod);
      for (const p of prims) ensurePrimitiveAabb(p);
      cache.set(key, prims);
    }
    const category = categoryOf(record);
    const before = writer.counts.written;
    for (const primitive of cache.get(key)) {
      tmpMat4.multiplyMatrices(matrix, primitive.matrix);
      writer.write(primitive, tmpMat4, category, tint, true);
    }
    const role = round4ViewmodelRole(record);
    if (role) viewmodelRoles[role] += writer.counts.written - before;
  };
  for (const asset of dump.hydrated_assets ?? []) {
    if (asset.mat4?.length !== 16) throw new Error(`Missing live mesh transform for ${asset.asset_id}`);
    drawAsset(asset, new Matrix4().fromArray(asset.mat4));
  }
  for (const batch of dump.instanced_glb_batches ?? []) {
    forEachInstance(binary, batch, (matrix, tint) => drawAsset(batch, matrix, tint));
  }
  writer.flush();
  return { ...writer.counts, foliageCutoutInstances, viewmodelRoles };
}

function defaultCategoryPbr(category) {
  switch (category) {
    case 1: return { roughness: 0.08, metallic: 0.0 }; // water
    case 2: return { roughness: 0.76, metallic: 0.0 }; // terrain
    case 3: return { roughness: 0.80, metallic: 0.0 }; // horizon
    case 4: return { roughness: 0.74, metallic: 0.0 }; // foliage
    case 5: return { roughness: 0.66, metallic: 0.0 }; // road / surface_patch
    case 6: return { roughness: 0.56, metallic: 0.12 }; // viewmodel
    case 7: return { roughness: 0.68, metallic: 0.0 }; // building / masonry
    default: return { roughness: 0.62, metallic: 0.04 }; // prop / other
  }
}

function surfaceSourceCode(source) {
  if (source === 'real_array') return 1;
  if (source === 'fallback') return 2;
  return 0;
}

function unpackV5Surface(binary, surf, manifest, bindings, record) {
  const { mat: info } = surf;
  const def = manifest?.materials?.[surf.material_key] ?? manifest?.[surf.material_key];
  const bindingIdx = Number.isInteger(surf.material_binding_index) ? surf.material_binding_index : -1;
  const binding = bindingIdx >= 0 && bindingIdx < bindings.length ? bindings[bindingIdx] : null;
  const roles = [def?.shader_role, def?.source_role, binding?.shader_role, surf.color_source];
  const usesBakedColor = roles.some((role) => /textured|baked/.test(role ?? ''));
  const isShaderColor = ['terrain_v5', 'horizon_v5', 'cobble', 'terrain', 'foliage_card'].includes(info?.shaderKind);

  const positions = arrayFromRef(binary, surf.pos);
  const normals = arrayFromRef(binary, surf.nrm);
  const uv = arrayFromRef(binary, surf.uv);
  const uv2 = arrayFromRef(binary, surf.uv2);
  const col = arrayFromRef(binary, surf.col);
  const col4 = arrayFromRef(binary, surf.col4);
  const custom0 = arrayFromRef(binary, surf.custom0);
  const custom1 = arrayFromRef(binary, surf.custom1);
  const custom2 = arrayFromRef(binary, surf.custom2);
  const indices = arrayFromRef(binary, surf.idx, Uint32Array);

  const isInteriorArray = Boolean(
    surf.is_interior_array
    || binding?.use_interior_array
    || binding?.kind === 'interior_v1'
    || def?.use_interior_array
    || def?.shader_role === 'seed_interior_surface'
    || binding?.shader_role === 'seed_interior_surface',
  );
  const isSunbeamShaft = Boolean(
    surf.is_sunbeam_shaft
    || (def?.alpha_mode === 'blend' && /sunbeam/i.test(String(record.name ?? record.node_path ?? ''))),
  );
  const hasV2Channels = Boolean(
    !isInteriorArray && custom2 && uv2 && (surf.has_v2_surface_channels || surf.is_v2_surface || (custom2.length > 0 && uv2.length > 0)),
  );
  const hasSemantic = Boolean(custom0 && custom1 && custom0.length > 0 && custom1.length > 0);
  const usesColor = Boolean((col4 || col) && (info?.use_vcol !== false || usesBakedColor || isShaderColor || hasV2Channels || isInteriorArray));
  const color = info?.color ?? def?.params?.color;
  if (!color && !usesColor && !hasV2Channels && !isInteriorArray) throw new Error(`No albedo data for ${surf.material_key}`);

  const category = categoryOf(record, info);
  const pbrDef = defaultCategoryPbr(category);
  const roughness = Number.isFinite(info?.roughness)
    ? info.roughness
    : Number.isFinite(def?.params?.roughness)
      ? def.params.roughness
      : pbrDef.roughness;
  const metallic = Number.isFinite(info?.metallic)
    ? info.metallic
    : Number.isFinite(def?.params?.metallic)
      ? def.params.metallic
      : pbrDef.metallic;

  const useSurfaceArrayBinding = Boolean(
    binding?.use_surface_array
    || surf.surface_array_source === 'real_array'
    || record.surface_array_source === 'real_array',
  );
  let matFlags = 0;
  if (isInteriorArray) {
    matFlags |= V5_MAT_FLAGS.INTERIOR_ARRAY_V1;
  } else if (hasV2Channels) {
    matFlags |= V5_MAT_FLAGS.SURFACE_ARRAY_V2;
  } else if (category === 2 && hasSemantic && useSurfaceArrayBinding) {
    matFlags |= V5_MAT_FLAGS.SURFACE_ARRAY_V1_TERRAIN;
  } else if (info?.shaderKind === 'cobble' && useSurfaceArrayBinding) {
    matFlags |= V5_MAT_FLAGS.SURFACE_ARRAY_V1_CAPITAL;
  }
  if (surf.cast_shadow !== false && record.cast_shadow !== false && category !== 1 && category !== 3 && category !== 6 && !isSunbeamShaft) {
    matFlags |= V5_MAT_FLAGS.CAST_SHADOW;
  }
  if (category === 4) {
    matFlags |= V5_MAT_FLAGS.DOUBLE_SIDED;
  }

  const sp = binding?.shader_params ?? def?.shader_params ?? {};
  const interiorParams = isInteriorArray ? {
    tileM: Number.isFinite(sp.interior_tile_m) ? Number(sp.interior_tile_m) : 4.0,
    wallTint: Array.isArray(sp.wall_tint) && sp.wall_tint.length >= 3
      ? [Number(sp.wall_tint[0]), Number(sp.wall_tint[1]), Number(sp.wall_tint[2])]
      : [1.0, 1.0, 1.0],
    overrideFloor: Number.isInteger(sp.override_floor_layer) ? sp.override_floor_layer : -1,
    overrideWainscot: Number.isInteger(sp.override_wainscot_layer) ? sp.override_wainscot_layer : -1,
    overrideWall: Number.isInteger(sp.override_wall_layer) ? sp.override_wall_layer : -1,
    overrideCeiling: Number.isInteger(sp.override_ceiling_layer) ? sp.override_ceiling_layer : -1,
    glassEmission: Number.isFinite(sp.window_glass_emission) ? Number(sp.window_glass_emission) : 1.35,
  } : null;

  return {
    positions,
    normals,
    uv,
    uv2,
    custom0,
    custom1,
    custom2,
    col4,
    col4Space: surf.col4_space ?? ((hasV2Channels || isInteriorArray) ? 'raw_linear_rgba' : 'none'),
    indices,
    category,
    matFlags,
    isSunbeamShaft,
    interiorParams,
    bindingIdx: bindingIdx >= 0 ? bindingIdx : 0xffffffff,
    surfaceSrc: surfaceSourceCode(surf.surface_array_source ?? binding?.surface_array_source ?? record.surface_array_source),
    fallbackZoneId: Number.isInteger(surf.dominant_surface_zone_id)
      ? surf.dominant_surface_zone_id
      : (Number.isInteger(record.surface_zone_id) ? record.surface_zone_id : -1),
    material: {
      color: usesColor && isShaderColor ? [1, 1, 1] : (color ?? [1, 1, 1]),
      vertexColors: usesColor ? col : null,
      emission: Math.max(0, ...(info?.emission ?? def?.emission ?? def?.params?.emission ?? [])),
      roughness,
      metallic,
      ao: 1.0,
    },
  };
}

function v5TriangleWriter(fd, camera, aspect, opts = {}) {
  const batchTris = 16384;
  const block = new ArrayBuffer(V5_TRIANGLE_BYTES * batchTris);
  const floats = new Float32Array(block);
  const uints = new Uint32Array(block);
  const ints = new Int32Array(block);
  const buffer = Buffer.from(block);
  const indices = new Uint32Array(3);
  const tmpUV = [0, 0];
  const flatNormal = [0, 0, 0];
  const wx = new Float64Array(3);
  const wy = new Float64Array(3);
  const wz = new Float64Array(3);
  const cornerLinRgba = new Float32Array(12);
  const tmpNormMat = new Matrix3();
  const frustumMargin = opts.frustumMargin ?? 1.2;
  const disableFrustumCull = Boolean(opts.disableFrustumCull);
  const tanY = Math.tan(camera.fov * Math.PI / 360) * frustumMargin;
  const frustum = { ...camera, tanY, tanX: tanY * aspect };
  const eyeX = frustum.eye[0], eyeY = frustum.eye[1], eyeZ = frustum.eye[2];
  const fwdX = frustum.forward[0], fwdY = frustum.forward[1], fwdZ = frustum.forward[2];
  const rightX = frustum.matrix[0], rightY = frustum.matrix[1], rightZ = frustum.matrix[2];
  const upX = frustum.matrix[4], upY = frustum.matrix[5], upZ = frustum.matrix[6];
  const fNear = frustum.near, fFar = frustum.far, fTanX = frustum.tanX, fTanY = frustum.tanY;
  const counts = {
    written: 0,
    clipped: 0,
    alphaDiscarded: 0,
    v2SurfaceTriangles: 0,
    v1ArrayTerrainTriangles: 0,
    interiorArrayTriangles: 0,
    categories: Array(9).fill(0),
    kitHistogram: Array(24).fill(0),
    interiorKitHistogram: Array(24).fill(0),
  };
  let offsetWords = 0;

  const flush = () => {
    if (offsetWords === 0) return;
    const length = offsetWords * 4;
    let done = 0;
    while (done < length) done += fs.writeSync(fd, buffer, done, length - done);
    offsetWords = 0;
  };

  function write(primitive, matrix, category, meta = {}, tint = [1, 1, 1], glb = false) {
    const {
      positions, normals, indices: primIndices, material,
      uv: primUv, uv2, custom0, custom1, custom2, col4,
    } = primitive;
    if (!positions || positions.length % 3) throw new Error('Missing or malformed triangle positions');
    const points = positions.length / 3;
    const n = primIndices?.length ?? points;
    if (n % 3) throw new Error('Non-triangular surface data');
    const e = matrix.elements;
    if (!disableFrustumCull && isAabbOutsideFrustum(ensurePrimitiveAabb(primitive), e, frustum)) {
      counts.clipped += (n / 3);
      return;
    }
    const normalMatrix = tmpNormMat.getNormalMatrix(matrix).elements;
    const colorStride = material.vertexColors ? material.vertexColors.length / points : 0;
    if (colorStride && colorStride !== 3 && colorStride !== 4) throw new Error('Malformed vertex colors');
    const invert = glb === (matrix.determinant() < 0);

    const matFlags = meta.matFlags ?? 0;
    const isV2 = Boolean(matFlags & V5_MAT_FLAGS.SURFACE_ARRAY_V2);
    const isV1Terrain = Boolean(matFlags & V5_MAT_FLAGS.SURFACE_ARRAY_V1_TERRAIN);
    const isInterior = Boolean(matFlags & V5_MAT_FLAGS.INTERIOR_ARRAY_V1);
    const interiorParams = primitive.interiorParams ?? null;
    if (primitive.isSunbeamShaft) return;
    const bindingIdx = meta.bindingIdx ?? 0xffffffff;
    const ownerNumId = (meta.ownerNumId ?? 0) >>> 0;
    const fallbackZoneId = meta.fallbackZoneId ?? -1;
    const surfaceSrc = meta.surfaceSrc ?? 0;
    const baseRoughness = Number.isFinite(material.roughness) ? material.roughness : defaultCategoryPbr(category).roughness;
    const baseMetallic = Number.isFinite(material.metallic) ? material.metallic : defaultCategoryPbr(category).metallic;
    const baseAo = Number.isFinite(material.ao) ? material.ao : 1.0;

    const uvSrc = material.uv ?? primUv ?? null;
    // Only V2 surface meshes author COLOR as raw linear [tint.rgb, secondary_blend_a];
    // non-V2 meshes carry sRGB vertex colors (or evaluated semantic colors in `col`).
    const hasRawLinearCol4 = Boolean(col4 && (isV2 || isInterior));
    const matUv = material.uv;
    const texture = material.texture;
    const emissionTexture = material.emissionTexture;
    const vertexColors = material.vertexColors;
    const matColor = material.color;
    const textureTransform = material.textureTransform;
    const albedoAo = Boolean(material.albedoAo);
    const matAlpha = material.alpha ?? 1;
    const isMaskAlpha = material.alphaMode === 'MASK';
    const alphaCutoff = material.alphaCutoff;
    const baseEmission = material.emission ?? 0;
    const tint0 = tint[0], tint1 = tint[1], tint2 = tint[2];
    const col0 = matColor[0], col1 = matColor[1], col2 = matColor[2];
    const mCol0 = col0 * tint0, mCol1 = col1 * tint1, mCol2 = col2 * tint2;
    const nm0 = normalMatrix[0], nm1 = normalMatrix[1], nm2 = normalMatrix[2];
    const nm3 = normalMatrix[3], nm4 = normalMatrix[4], nm5 = normalMatrix[5];
    const nm6 = normalMatrix[6], nm7 = normalMatrix[7], nm8 = normalMatrix[8];

    for (let i = 0; i < n; i += 3) {
      const i0 = primIndices ? primIndices[i] : i;
      const i1 = primIndices ? primIndices[i + (invert ? 2 : 1)] : (i + (invert ? 2 : 1));
      const i2 = primIndices ? primIndices[i + (invert ? 1 : 2)] : (i + (invert ? 1 : 2));
      if (i0 >= points || i1 >= points || i2 >= points) {
        throw new Error('Vertex index is outside its buffer');
      }
      indices[0] = i0;
      indices[1] = i1;
      indices[2] = i2;

      // Transform positions & frustum cull
      let mask = 63;
      for (let corner = 0; corner < 3; corner += 1) {
        const s = indices[corner] * 3;
        const px = positions[s];
        const py = positions[s + 1];
        const pz = positions[s + 2];
        const x = e[0] * px + e[4] * py + e[8] * pz + e[12];
        const y = e[1] * px + e[5] * py + e[9] * pz + e[13];
        const z = e[2] * px + e[6] * py + e[10] * pz + e[14];
        wx[corner] = x;
        wy[corner] = y;
        wz[corner] = z;
        if (!disableFrustumCull && mask !== 0) {
          const dx = x - eyeX;
          const dy = y - eyeY;
          const dz = z - eyeZ;
          const depth = dx * fwdX + dy * fwdY + dz * fwdZ;
          const across = dx * rightX + dy * rightY + dz * rightZ;
          const up = dx * upX + dy * upY + dz * upZ;
          const cd = depth > fNear ? depth : fNear;
          const hw = cd * fTanX;
          const hh = cd * fTanY;
          mask &= (depth < fNear ? 1 : 0) | (depth > fFar ? 2 : 0)
            | (across < -hw ? 4 : 0) | (across > hw ? 8 : 0)
            | (up < -hh ? 16 : 0) | (up > hh ? 32 : 0);
        }
      }
      if (!disableFrustumCull && mask) {
        counts.clipped += 1;
        continue;
      }

      if (!normals) {
        const ax = wx[1] - wx[0];
        const ay = wy[1] - wy[0];
        const az = wz[1] - wz[0];
        const bx = wx[2] - wx[0];
        const by = wy[2] - wy[0];
        const bz = wz[2] - wz[0];
        flatNormal[0] = ay * bz - az * by;
        flatNormal[1] = az * bx - ax * bz;
        flatNormal[2] = ax * by - ay * bx;
      }

      // Evaluate non-v2 texture/alpha/emission if needed
      let emission = baseEmission;
      if (hasRawLinearCol4) {
        for (let corner = 0; corner < 3; corner += 1) {
          const ci = indices[corner] * 4;
          const co = corner * 4;
          cornerLinRgba[co] = col4[ci];
          cornerLinRgba[co + 1] = col4[ci + 1];
          cornerLinRgba[co + 2] = col4[ci + 2];
          cornerLinRgba[co + 3] = col4[ci + 3];
        }
      } else {
        const centerU = matUv ? (matUv[i0 * 2] + matUv[i1 * 2] + matUv[i2 * 2]) / 3 : 0;
        const centerV = matUv ? (matUv[i0 * 2 + 1] + matUv[i1 * 2 + 1] + matUv[i2 * 2 + 1]) / 3 : 0;
        let coverage = 0;
        let emMask = 0;
        for (let corner = 0; corner < 3; corner += 1) {
          const idx = indices[corner];
          const co = corner * 4;
          if (matUv) triangleUVs(matUv, idx, centerU, centerV, textureTransform, tmpUV);
          const pixel = texture && matUv ? texturePixel(texture, tmpUV[0], tmpUV[1]) : -1;
          let ao = 1;
          if (pixel >= 0 && albedoAo) ao -= (1 - texture.rgba[pixel + 3] / 255) * 0.18;
          if (isMaskAlpha) {
            const alpha = pixel >= 0 && !albedoAo ? texture.rgba[pixel + 3] / 255 : 1;
            coverage += alpha * matAlpha * (colorStride === 4 ? vertexColors[4 * idx + 3] : 1);
          }
          if (emissionTexture && matUv) {
            const emOff = texturePixel(emissionTexture, tmpUV[0], tmpUV[1]);
            emMask += emissionTexture.rgba[emOff + 1] / 255;
          }
          const s0 = pixel < 0 ? 1 : texture.rgba[pixel] / 255;
          const s1 = pixel < 0 ? 1 : texture.rgba[pixel + 1] / 255;
          const s2 = pixel < 0 ? 1 : texture.rgba[pixel + 2] / 255;
          let v0 = 1, v1 = 1, v2 = 1;
          if (vertexColors) {
            const vOff = colorStride * idx;
            v0 = glb ? linearToSrgbFast(vertexColors[vOff]) : vertexColors[vOff];
            v1 = glb ? linearToSrgbFast(vertexColors[vOff + 1]) : vertexColors[vOff + 1];
            v2 = glb ? linearToSrgbFast(vertexColors[vOff + 2]) : vertexColors[vOff + 2];
          }
          cornerLinRgba[co] = srgbFloatToLinear(s0 * mCol0 * v0 * ao);
          cornerLinRgba[co + 1] = srgbFloatToLinear(s1 * mCol1 * v1 * ao);
          cornerLinRgba[co + 2] = srgbFloatToLinear(s2 * mCol2 * v2 * ao);
          cornerLinRgba[co + 3] = col4 ? col4[idx * 4 + 3] : 1.0;
        }
        if (isMaskAlpha && coverage / 3 < alphaCutoff) {
          counts.alphaDiscarded += 1;
          continue;
        }
        emission = baseEmission + emMask * (2 / 3);
      }

      // Write 3 V5Vertex entries (26 floats each)
      const base = offsetWords;
      for (let corner = 0; corner < 3; corner += 1) {
        const vi = indices[corner];
        const vo = base + corner * 26;
        const co = corner * 4;
        // pos (3)
        floats[vo] = wx[corner];
        floats[vo + 1] = wy[corner];
        floats[vo + 2] = wz[corner];
        // nrm (3)
        let nx, ny, nz;
        if (normals) {
          const nOff = 3 * vi;
          const nxIn = normals[nOff];
          const nyIn = normals[nOff + 1];
          const nzIn = normals[nOff + 2];
          nx = nm0 * nxIn + nm3 * nyIn + nm6 * nzIn;
          ny = nm1 * nxIn + nm4 * nyIn + nm7 * nzIn;
          nz = nm2 * nxIn + nm5 * nyIn + nm8 * nzIn;
        } else {
          nx = flatNormal[0];
          ny = flatNormal[1];
          nz = flatNormal[2];
        }
        const invL = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
        floats[vo + 3] = nx * invL;
        floats[vo + 4] = ny * invL;
        floats[vo + 5] = nz * invL;
        // uv (2)
        if (uvSrc) {
          floats[vo + 6] = uvSrc[2 * vi];
          floats[vo + 7] = uvSrc[2 * vi + 1];
        } else {
          floats[vo + 6] = 0;
          floats[vo + 7] = 0;
        }
        // uv2 (2)
        if (uv2) {
          floats[vo + 8] = uv2[2 * vi];
          floats[vo + 9] = uv2[2 * vi + 1];
        } else {
          floats[vo + 8] = 0;
          floats[vo + 9] = 0;
        }
        // custom0 (4)
        if (custom0) {
          const cOff = 4 * vi;
          floats[vo + 10] = custom0[cOff];
          floats[vo + 11] = custom0[cOff + 1];
          floats[vo + 12] = custom0[cOff + 2];
          floats[vo + 13] = custom0[cOff + 3];
        } else {
          floats[vo + 10] = 0;
          floats[vo + 11] = 0;
          floats[vo + 12] = 0;
          floats[vo + 13] = 0;
        }
        // custom1 (4)
        if (custom1) {
          const cOff = 4 * vi;
          floats[vo + 14] = custom1[cOff];
          floats[vo + 15] = custom1[cOff + 1];
          floats[vo + 16] = custom1[cOff + 2];
          floats[vo + 17] = custom1[cOff + 3];
        } else {
          floats[vo + 14] = 0;
          floats[vo + 15] = 0;
          floats[vo + 16] = 0;
          floats[vo + 17] = 0;
        }
        // custom2 (4)
        if (custom2) {
          const cOff = 4 * vi;
          floats[vo + 18] = custom2[cOff];
          floats[vo + 19] = custom2[cOff + 1];
          floats[vo + 20] = custom2[cOff + 2];
          floats[vo + 21] = custom2[cOff + 3];
        } else {
          floats[vo + 18] = 0;
          floats[vo + 19] = 0;
          floats[vo + 20] = fallbackZoneId;
          floats[vo + 21] = 255;
        }
        // col4 (4, linear RGBA)
        floats[vo + 22] = cornerLinRgba[co];
        floats[vo + 23] = cornerLinRgba[co + 1];
        floats[vo + 24] = cornerLinRgba[co + 2];
        floats[vo + 25] = cornerLinRgba[co + 3];
      }

      // Per-triangle metadata (14 words at offset 78..91)
      let flatZoneId = isV2 && custom2 ? Math.floor(custom2[4 * i0 + 2] + 0.5) : fallbackZoneId;
      let flatGradeId = isV2 && custom2 ? Math.floor(custom2[4 * i0 + 3] + 0.5) : 255;
      let flatKitPri = isV2 && uv2 ? Math.max(0, Math.min(23, Math.floor(uv2[2 * i0] + 0.5))) : -1;
      let flatKitSec = isV2 && uv2 ? Math.max(0, Math.min(23, Math.floor(uv2[2 * i0 + 1] + 0.5))) : -1;
      if (isInterior && uv2) {
        let layerIdx = Math.max(0, Math.min(23, Math.floor(uv2[2 * i0] + 0.5)));
        const roleId = Math.max(0, Math.min(15, Math.floor(uv2[2 * i0 + 1] + 0.5)));
        if (interiorParams) {
          if (roleId === 0 && interiorParams.overrideFloor >= 0) layerIdx = Math.min(23, interiorParams.overrideFloor);
          else if (roleId === 2 && interiorParams.overrideWainscot >= 0) layerIdx = Math.min(23, interiorParams.overrideWainscot);
          else if (roleId === 3 && interiorParams.overrideWall >= 0) layerIdx = Math.min(23, interiorParams.overrideWall);
          else if (roleId === 5 && interiorParams.overrideCeiling >= 0) layerIdx = Math.min(23, interiorParams.overrideCeiling);
          if (roleId === 3 && interiorParams.wallTint) {
            // Bake RoomCustomizer wall_tint directly into vertex linear tint RGB
            for (let c = 0; c < 3; c += 1) {
              const vo = base + c * 26;
              floats[vo + 22] *= interiorParams.wallTint[0];
              floats[vo + 23] *= interiorParams.wallTint[1];
              floats[vo + 24] *= interiorParams.wallTint[2];
            }
          }
          if (roleId === 8 || layerIdx === 23) {
            emission = interiorParams.glassEmission ?? 1.45;
          }
        }
        flatKitPri = layerIdx;
        flatKitSec = roleId;
        flatZoneId = roleId;
        flatGradeId = Math.round((interiorParams?.tileM ?? 4.0) * 100);
      }

      floats[base + 78] = emission;
      floats[base + 79] = baseRoughness;
      floats[base + 80] = baseMetallic;
      floats[base + 81] = baseAo;
      uints[base + 82] = category >>> 0;
      uints[base + 83] = matFlags >>> 0;
      uints[base + 84] = bindingIdx >>> 0;
      uints[base + 85] = ownerNumId;
      ints[base + 86] = flatZoneId;
      ints[base + 87] = flatGradeId;
      ints[base + 88] = flatKitPri;
      ints[base + 89] = flatKitSec;
      uints[base + 90] = surfaceSrc >>> 0;
      uints[base + 91] = 0;

      offsetWords += V5_WORDS_PER_TRIANGLE;
      if (offsetWords === floats.length) flush();
      counts.written += 1;
      counts.categories[category] = (counts.categories[category] ?? 0) + 1;
      if (isV2) {
        counts.v2SurfaceTriangles += 1;
        if (flatKitPri >= 0 && flatKitPri < 24) counts.kitHistogram[flatKitPri] += 1;
      } else if (isInterior) {
        counts.interiorArrayTriangles += 1;
        if (flatKitPri >= 0 && flatKitPri < 24) counts.interiorKitHistogram[flatKitPri] += 1;
      } else if (isV1Terrain) {
        counts.v1ArrayTerrainTriangles += 1;
      }
    }
  }

  return { write, flush, counts };
}

/**
 * Packs a live Godot V5-03 (or legacy v1) world dump into the 368-byte V5-04
 * binary triangle stream carrying full vertex channels (`pos`, `nrm`, `uv`,
 * `uv2`, `custom0`, `custom1`, `custom2`, `col4`), material bindings, and
 * deterministic per-mesh `owner_id` provenance.
 */
export function writeV5Triangles(entry, binary, fd, repoRoot, camera, aspect, opts = {}) {
  const { dump } = entry;
  const writer = v5TriangleWriter(fd, camera, aspect, opts);
  const manifest = dump.material_manifest;
  const bindings = Array.isArray(dump.material_bindings) ? dump.material_bindings : [];
  const viewmodelRoles = { hand: 0, weapon: 0 };
  let foliageCutoutInstances = 0;
  const ownerMap = new Map();

  const registerOwner = (record, category) => {
    const ownerStr = (typeof record.owner_id === 'string' && record.owner_id.length > 0)
      ? record.owner_id
      : (record.asset_id ? `asset:${record.asset_id}` : `${record.mesh_source ?? record.category ?? 'mesh'}:${record.name ?? record.node_path ?? 'unnamed'}`);
    const ownerNumId = deriveOwnerNumericId(ownerStr, record.owner_numeric_id);
    if (!ownerMap.has(ownerStr)) {
      ownerMap.set(ownerStr, {
        owner_id: ownerStr,
        owner_numeric_id: ownerNumId,
        rgb: ownerNumericIdToRgb(ownerNumId),
        mesh_source: record.mesh_source ?? (record.asset_id ? 'glb_asset' : record.category ?? 'unknown'),
        surface_zone: record.surface_zone ?? record.category ?? 'unknown',
        category,
      });
    }
    return ownerNumId;
  };

  for (const mesh of dump.array_meshes ?? []) {
    const matrix = matrixFromGodot12(mesh.xform);
    const before = writer.counts.written;
    for (const surf of mesh.surfaces ?? []) {
      const primitive = unpackV5Surface(binary, surf, manifest, bindings, mesh);
      const ownerNumId = registerOwner(mesh, primitive.category);
      writer.write(primitive, matrix, primitive.category, {
        matFlags: primitive.matFlags,
        bindingIdx: primitive.bindingIdx,
        ownerNumId,
        fallbackZoneId: primitive.fallbackZoneId,
        surfaceSrc: primitive.surfaceSrc,
      });
    }
    const role = round4ViewmodelRole(mesh);
    if (role) viewmodelRoles[role] += writer.counts.written - before;
  }

  for (const batch of dump.multimeshes ?? []) {
    const surfaces = (batch.surfaces ?? []).map((surf) => {
      const primitive = unpackV5Surface(binary, surf, manifest, bindings, batch);
      const definition = (manifest?.materials ?? manifest)?.[surf.material_key];
      const cutout = primitive.category === 4 && prepareRound4FoliageCutout(primitive, arrayFromRef(binary, surf.uv), definition);
      return { primitive, cutout };
    });
    const hasCutout = surfaces.some((surface) => surface.cutout);
    const customData = hasCutout && arrayFromRef(binary, batch.instance_custom?.bin_ref ?? batch.custom_data);
    const customStride = batch.instance_custom?.stride ?? 4;
    if (customData && customData.length !== batch.count * customStride) {
      throw new Error(`Malformed ground-cover instance data for ${batch.name}`);
    }
    forEachInstance(binary, batch, (matrix, tint, instance) => {
      for (const { primitive, cutout } of surfaces) {
        const ownerNumId = registerOwner(batch, primitive.category);
        const meta = {
          matFlags: primitive.matFlags,
          bindingIdx: primitive.bindingIdx,
          ownerNumId,
          fallbackZoneId: primitive.fallbackZoneId,
          surfaceSrc: primitive.surfaceSrc,
        };
        if (cutout) {
          const geometry = cutout(customData?.[instance * customStride] ?? 0);
          writer.write(geometry, matrix, primitive.category, meta, tint.map(linearToSrgb));
        } else {
          writer.write(primitive, matrix, primitive.category, meta, tint);
        }
      }
      if (hasCutout) foliageCutoutInstances += 1;
    });
  }

  const cache = opts.glbCache instanceof Map ? opts.glbCache : new Map();
  const maxCache = opts.glbCacheCapacity ?? DEFAULT_GLB_CACHE_CAPACITY;
  const tmpMat4 = new Matrix4();
  const drawAsset = (record, matrix, tint) => {
    const file = resolveRound4Glb(record, repoRoot);
    const lod = record.lod ?? record.lod_index ?? 0;
    const key = `${file}#${lod}`;
    if (!cache.has(key)) {
      if (cache.size >= maxCache) cache.delete(cache.keys().next().value);
      const prims = loadRound4Glb(file, lod);
      for (const p of prims) ensurePrimitiveAabb(p);
      cache.set(key, prims);
    }
    const category = categoryOf(record);
    const ownerNumId = registerOwner(record, category);
    const castFlag = (record.cast_shadow !== false && category !== 1 && category !== 3 && category !== 6)
      ? V5_MAT_FLAGS.CAST_SHADOW
      : 0;
    const before = writer.counts.written;
    for (const primitive of cache.get(key)) {
      tmpMat4.multiplyMatrices(matrix, primitive.matrix);
      writer.write(
        primitive,
        tmpMat4,
        category,
        {
          matFlags: castFlag,
          bindingIdx: 0xffffffff,
          ownerNumId,
          fallbackZoneId: -1,
          surfaceSrc: 0,
        },
        tint,
        true,
      );
    }
    const role = round4ViewmodelRole(record);
    if (role) viewmodelRoles[role] += writer.counts.written - before;
  };

  for (const asset of dump.hydrated_assets ?? []) {
    if (asset.mat4?.length !== 16) throw new Error(`Missing live mesh transform for ${asset.asset_id}`);
    drawAsset(asset, new Matrix4().fromArray(asset.mat4), [1, 1, 1]);
  }
  for (const batch of dump.instanced_glb_batches ?? []) {
    forEachInstance(binary, batch, (matrix, tint) => drawAsset(batch, matrix, tint));
  }

  writer.flush();
  const ownerLegend = [...ownerMap.values()].sort((a, b) => a.owner_id.localeCompare(b.owner_id));
  return {
    ...writer.counts,
    foliageCutoutInstances,
    viewmodelRoles,
    ownerCount: ownerLegend.length,
    ownerLegend,
  };
}
