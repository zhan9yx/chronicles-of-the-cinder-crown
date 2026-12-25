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
});
const FLOATS_PER_TRIANGLE = ROUND4_TRIANGLE_BYTES / 4;
const V5_WORDS_PER_TRIANGLE = V5_TRIANGLE_BYTES / 4;
const BETWEEN = 1.12;

function srgbFloatToLinear(c) {
  const x = Math.max(0, Math.min(1, c));
  return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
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

export function writeRound4Triangles(entry, binary, fd, repoRoot, camera, aspect) {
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

  const cache = new Map();
  const drawAsset = (record, matrix, tint) => {
    const file = resolveRound4Glb(record, repoRoot);
    const lod = record.lod ?? record.lod_index ?? 0;
    const key = `${file}#${lod}`;
    if (!cache.has(key)) {
      if (cache.size === 12) cache.delete(cache.keys().next().value);
      cache.set(key, loadRound4Glb(file, lod));
    }
    const category = categoryOf(record);
    const before = writer.counts.written;
    for (const primitive of cache.get(key)) {
      writer.write(primitive, matrix.clone().multiply(primitive.matrix), category, tint, true);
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

  const hasV2Channels = Boolean(
    custom2 && uv2 && (surf.has_v2_surface_channels || surf.is_v2_surface || (custom2.length > 0 && uv2.length > 0)),
  );
  const hasSemantic = Boolean(custom0 && custom1 && custom0.length > 0 && custom1.length > 0);
  const usesColor = Boolean((col4 || col) && (info?.use_vcol !== false || usesBakedColor || isShaderColor || hasV2Channels));
  const color = info?.color ?? def?.params?.color;
  if (!color && !usesColor && !hasV2Channels) throw new Error(`No albedo data for ${surf.material_key}`);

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
  if (hasV2Channels) {
    matFlags |= V5_MAT_FLAGS.SURFACE_ARRAY_V2;
  } else if (category === 2 && hasSemantic && useSurfaceArrayBinding) {
    matFlags |= V5_MAT_FLAGS.SURFACE_ARRAY_V1_TERRAIN;
  } else if (info?.shaderKind === 'cobble' && useSurfaceArrayBinding) {
    matFlags |= V5_MAT_FLAGS.SURFACE_ARRAY_V1_CAPITAL;
  }
  if (surf.cast_shadow !== false && record.cast_shadow !== false && category !== 1 && category !== 3 && category !== 6) {
    matFlags |= V5_MAT_FLAGS.CAST_SHADOW;
  }
  if (category === 4) {
    matFlags |= V5_MAT_FLAGS.DOUBLE_SIDED;
  }

  return {
    positions,
    normals,
    uv,
    uv2,
    custom0,
    custom1,
    custom2,
    col4,
    col4Space: surf.col4_space ?? (hasV2Channels ? 'raw_linear_rgba' : 'none'),
    indices,
    category,
    matFlags,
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
  const batchTris = 4096;
  const block = new ArrayBuffer(V5_TRIANGLE_BYTES * batchTris);
  const floats = new Float32Array(block);
  const uints = new Uint32Array(block);
  const ints = new Int32Array(block);
  const buffer = Buffer.from(block);
  const indices = new Uint32Array(3);
  const tmpUV = [0, 0];
  const flatNormal = [0, 0, 0];
  const frustumMargin = opts.frustumMargin ?? 1.2;
  const disableFrustumCull = Boolean(opts.disableFrustumCull);
  const tanY = Math.tan(camera.fov * Math.PI / 360) * frustumMargin;
  const frustum = { ...camera, tanY, tanX: tanY * aspect };
  const counts = {
    written: 0,
    clipped: 0,
    alphaDiscarded: 0,
    v2SurfaceTriangles: 0,
    v1ArrayTerrainTriangles: 0,
    categories: Array(9).fill(0),
    kitHistogram: Array(24).fill(0),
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
      uv: primUv, uv2, custom0, custom1, custom2, col4, col4Space,
    } = primitive;
    if (!positions || positions.length % 3) throw new Error('Missing or malformed triangle positions');
    const points = positions.length / 3;
    const n = primIndices?.length ?? points;
    if (n % 3) throw new Error('Non-triangular surface data');
    const normalMatrix = new Matrix3().getNormalMatrix(matrix).elements;
    const colorStride = material.vertexColors ? material.vertexColors.length / points : 0;
    if (colorStride && colorStride !== 3 && colorStride !== 4) throw new Error('Malformed vertex colors');
    const invert = glb === (matrix.determinant() < 0);
    const e = matrix.elements;

    const matFlags = meta.matFlags ?? 0;
    const isV2 = Boolean(matFlags & V5_MAT_FLAGS.SURFACE_ARRAY_V2);
    const isV1Terrain = Boolean(matFlags & V5_MAT_FLAGS.SURFACE_ARRAY_V1_TERRAIN);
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
    const hasRawLinearCol4 = Boolean(col4 && isV2);

    for (let i = 0; i < n; i += 3) {
      indices[0] = primIndices?.[i] ?? i;
      indices[1] = primIndices?.[i + (invert ? 2 : 1)] ?? i + (invert ? 2 : 1);
      indices[2] = primIndices?.[i + (invert ? 1 : 2)] ?? i + (invert ? 1 : 2);
      if (indices[0] >= points || indices[1] >= points || indices[2] >= points) {
        throw new Error('Vertex index is outside its buffer');
      }

      // Transform positions & frustum cull
      let mask = 63;
      const wx = [0, 0, 0];
      const wy = [0, 0, 0];
      const wz = [0, 0, 0];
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
        if (!disableFrustumCull) {
          mask &= planeMask(x, y, z, frustum);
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
      let emission = material.emission ?? 0;
      const cornerLinRgba = [[1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1]];
      if (hasRawLinearCol4) {
        for (let corner = 0; corner < 3; corner += 1) {
          const ci = indices[corner] * 4;
          cornerLinRgba[corner][0] = col4[ci];
          cornerLinRgba[corner][1] = col4[ci + 1];
          cornerLinRgba[corner][2] = col4[ci + 2];
          cornerLinRgba[corner][3] = col4[ci + 3];
        }
      } else {
        const { uv: matUv, texture, emissionTexture, vertexColors, color, textureTransform } = material;
        const centerU = matUv ? (matUv[indices[0] * 2] + matUv[indices[1] * 2] + matUv[indices[2] * 2]) / 3 : 0;
        const centerV = matUv ? (matUv[indices[0] * 2 + 1] + matUv[indices[1] * 2 + 1] + matUv[indices[2] * 2 + 1]) / 3 : 0;
        let coverage = 0;
        let emMask = 0;
        for (let corner = 0; corner < 3; corner += 1) {
          const idx = indices[corner];
          if (matUv) triangleUVs(matUv, idx, centerU, centerV, textureTransform, tmpUV);
          const pixel = texture && matUv ? texturePixel(texture, ...tmpUV) : -1;
          let ao = 1;
          if (pixel >= 0 && material.albedoAo) ao -= (1 - texture.rgba[pixel + 3] / 255) * 0.18;
          const alpha = pixel >= 0 && !material.albedoAo ? texture.rgba[pixel + 3] / 255 : 1;
          coverage += alpha * (material.alpha ?? 1) * (colorStride === 4 ? vertexColors[4 * idx + 3] : 1);
          if (emissionTexture && matUv) {
            const emOff = texturePixel(emissionTexture, ...tmpUV);
            emMask += emissionTexture.rgba[emOff + 1] / 255;
          }
          for (let c = 0; c < 3; c += 1) {
            const sampled = pixel < 0 ? 1 : texture.rgba[pixel + c] / 255;
            const vertex = vertexColors ? vertexColors[colorStride * idx + c] : 1;
            const vertexSrgb = glb ? linearToSrgb(vertex) : vertex;
            const srgbVal = Math.max(0, Math.min(1, sampled * color[c] * vertexSrgb * tint[c] * ao));
            cornerLinRgba[corner][c] = srgbFloatToLinear(srgbVal);
          }
          cornerLinRgba[corner][3] = col4 ? col4[idx * 4 + 3] : 1.0;
        }
        if (material.alphaMode === 'MASK' && coverage / 3 < material.alphaCutoff) {
          counts.alphaDiscarded += 1;
          continue;
        }
        emission = (material.emission ?? 0) + emMask * (2 / 3);
      }

      // Write 3 V5Vertex entries (26 floats each)
      const base = offsetWords;
      for (let corner = 0; corner < 3; corner += 1) {
        const vi = indices[corner];
        const vo = base + corner * 26;
        // pos (3)
        floats[vo] = wx[corner];
        floats[vo + 1] = wy[corner];
        floats[vo + 2] = wz[corner];
        // nrm (3)
        const nxIn = normals ? normals[3 * vi] : flatNormal[0];
        const nyIn = normals ? normals[3 * vi + 1] : flatNormal[1];
        const nzIn = normals ? normals[3 * vi + 2] : flatNormal[2];
        const nx = normals ? normalMatrix[0] * nxIn + normalMatrix[3] * nyIn + normalMatrix[6] * nzIn : flatNormal[0];
        const ny = normals ? normalMatrix[1] * nxIn + normalMatrix[4] * nyIn + normalMatrix[7] * nzIn : flatNormal[1];
        const nz = normals ? normalMatrix[2] * nxIn + normalMatrix[5] * nyIn + normalMatrix[8] * nzIn : flatNormal[2];
        const invL = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
        floats[vo + 3] = nx * invL;
        floats[vo + 4] = ny * invL;
        floats[vo + 5] = nz * invL;
        // uv (2)
        floats[vo + 6] = uvSrc ? uvSrc[2 * vi] : 0;
        floats[vo + 7] = uvSrc ? uvSrc[2 * vi + 1] : 0;
        // uv2 (2)
        floats[vo + 8] = uv2 ? uv2[2 * vi] : 0;
        floats[vo + 9] = uv2 ? uv2[2 * vi + 1] : 0;
        // custom0 (4)
        floats[vo + 10] = custom0 ? custom0[4 * vi] : 0;
        floats[vo + 11] = custom0 ? custom0[4 * vi + 1] : 0;
        floats[vo + 12] = custom0 ? custom0[4 * vi + 2] : 0;
        floats[vo + 13] = custom0 ? custom0[4 * vi + 3] : 0;
        // custom1 (4)
        floats[vo + 14] = custom1 ? custom1[4 * vi] : 0;
        floats[vo + 15] = custom1 ? custom1[4 * vi + 1] : 0;
        floats[vo + 16] = custom1 ? custom1[4 * vi + 2] : 0;
        floats[vo + 17] = custom1 ? custom1[4 * vi + 3] : 0;
        // custom2 (4)
        floats[vo + 18] = custom2 ? custom2[4 * vi] : 0;
        floats[vo + 19] = custom2 ? custom2[4 * vi + 1] : 0;
        floats[vo + 20] = custom2 ? custom2[4 * vi + 2] : fallbackZoneId;
        floats[vo + 21] = custom2 ? custom2[4 * vi + 3] : 255;
        // col4 (4, linear RGBA)
        floats[vo + 22] = cornerLinRgba[corner][0];
        floats[vo + 23] = cornerLinRgba[corner][1];
        floats[vo + 24] = cornerLinRgba[corner][2];
        floats[vo + 25] = cornerLinRgba[corner][3];
      }

      // Per-triangle metadata (14 words at offset 78..91)
      const i0 = indices[0];
      const flatZoneId = isV2 && custom2 ? Math.floor(custom2[4 * i0 + 2] + 0.5) : fallbackZoneId;
      const flatGradeId = isV2 && custom2 ? Math.floor(custom2[4 * i0 + 3] + 0.5) : 255;
      const flatKitPri = isV2 && uv2 ? Math.max(0, Math.min(23, Math.floor(uv2[2 * i0] + 0.5))) : -1;
      const flatKitSec = isV2 && uv2 ? Math.max(0, Math.min(23, Math.floor(uv2[2 * i0 + 1] + 0.5))) : -1;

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

  const cache = new Map();
  const drawAsset = (record, matrix, tint) => {
    const file = resolveRound4Glb(record, repoRoot);
    const lod = record.lod ?? record.lod_index ?? 0;
    const key = `${file}#${lod}`;
    if (!cache.has(key)) {
      if (cache.size === 12) cache.delete(cache.keys().next().value);
      cache.set(key, loadRound4Glb(file, lod));
    }
    const category = categoryOf(record);
    const ownerNumId = registerOwner(record, category);
    const castFlag = (record.cast_shadow !== false && category !== 1 && category !== 3 && category !== 6)
      ? V5_MAT_FLAGS.CAST_SHADOW
      : 0;
    const before = writer.counts.written;
    for (const primitive of cache.get(key)) {
      writer.write(
        primitive,
        matrix.clone().multiply(primitive.matrix),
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
