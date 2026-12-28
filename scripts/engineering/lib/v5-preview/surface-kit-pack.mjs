/**
 * @file scripts/engineering/lib/v5-preview/surface-kit-pack.mjs
 * Strict 24-layer PBR Surface Kit loader, SHA-256 contract verifier, binary
 * mip-pyramid packer for `round4-cpu.cpp --v5`, and direct reference sampler
 * for mathematical accuracy tests across all 24 base layers (0..23).
 */

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { decodePngBufferToRgba } from '../../../art/atlas/software-ortho-baker.mjs';

export const V5_TEXPACK_MAGIC = 'V5TXPK01';
export const EXPECTED_LAYER_COUNT = 24;
export const DEFAULT_MANIFEST_REL = 'godot/assets/surface_kits/surface_kit_array_manifest.json';
export const DEFAULT_BINDING_REL = 'data/asset_standards/surface_binding.v2.json';
export const DEFAULT_INTERIOR_MANIFEST_REL = 'godot/assets/interior_kits/interior_kit_array_manifest.json';
export const DEFAULT_INTERIOR_BINDING_REL = 'data/asset_standards/interior_binding.v1.json';

function sha256Buffer(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

export function srgbByteToLinear(b) {
  const c = Math.max(0, Math.min(255, b)) / 255.0;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function linearToSrgbFloat(v) {
  const c = Math.max(0, Math.min(1, v));
  return c <= 0.0031308 ? c * 12.92 : 1.055 * (c ** (1.0 / 2.4)) - 0.055;
}

export function linearToSrgbByte(v) {
  return Math.max(0, Math.min(255, Math.round(linearToSrgbFloat(v) * 255.0)));
}

export function decodeTangentNormalBytes(r, g, b) {
  const x = (r / 255.0) * 2.0 - 1.0;
  const y = (g / 255.0) * 2.0 - 1.0;
  const z = (b / 255.0) * 2.0 - 1.0;
  const len = Math.hypot(x, y, z);
  if (len < 1e-5) return [0, 0, 1];
  return [x / len, y / len, z / len];
}

function generateBoxMipFromRgba(prevRgba, prevW, prevH, { isNormal, isSrgb }) {
  const nextW = Math.max(1, prevW >> 1);
  const nextH = Math.max(1, prevH >> 1);
  const next = new Uint8Array(nextW * nextH * 4);
  for (let y = 0; y < nextH; y += 1) {
    const y0 = y * 2;
    const y1 = y === nextH - 1 ? prevH - 1 : Math.min(prevH - 1, y0 + 1);
    for (let x = 0; x < nextW; x += 1) {
      const x0 = x * 2;
      const x1 = x === nextW - 1 ? prevW - 1 : Math.min(prevW - 1, x0 + 1);
      const dst = (y * nextW + x) * 4;
      let count = 0;
      if (isNormal) {
        let sx = 0;
        let sy = 0;
        let sz = 0;
        for (let py = y0; py <= y1; py += 1) {
          for (let px = x0; px <= x1; px += 1) {
            const so = (py * prevW + px) * 4;
            sx += (prevRgba[so] / 255.0) * 2.0 - 1.0;
            sy += (prevRgba[so + 1] / 255.0) * 2.0 - 1.0;
            sz += (prevRgba[so + 2] / 255.0) * 2.0 - 1.0;
            count += 1;
          }
        }
        const len = Math.hypot(sx, sy, sz);
        if (len > 1e-6) {
          sx /= len;
          sy /= len;
          sz /= len;
        } else {
          sx = 0;
          sy = 0;
          sz = 1;
        }
        next[dst] = Math.max(0, Math.min(255, Math.round((sx * 0.5 + 0.5) * 255)));
        next[dst + 1] = Math.max(0, Math.min(255, Math.round((sy * 0.5 + 0.5) * 255)));
        next[dst + 2] = Math.max(0, Math.min(255, Math.round((sz * 0.5 + 0.5) * 255)));
        next[dst + 3] = 255;
      } else if (isSrgb) {
        let sr = 0;
        let sg = 0;
        let sb = 0;
        let sa = 0;
        for (let py = y0; py <= y1; py += 1) {
          for (let px = x0; px <= x1; px += 1) {
            const so = (py * prevW + px) * 4;
            sr += srgbByteToLinear(prevRgba[so]);
            sg += srgbByteToLinear(prevRgba[so + 1]);
            sb += srgbByteToLinear(prevRgba[so + 2]);
            sa += prevRgba[so + 3];
            count += 1;
          }
        }
        next[dst] = linearToSrgbByte(sr / count);
        next[dst + 1] = linearToSrgbByte(sg / count);
        next[dst + 2] = linearToSrgbByte(sb / count);
        next[dst + 3] = Math.max(0, Math.min(255, Math.round(sa / count)));
      } else {
        let sr = 0;
        let sg = 0;
        let sb = 0;
        let sa = 0;
        for (let py = y0; py <= y1; py += 1) {
          for (let px = x0; px <= x1; px += 1) {
            const so = (py * prevW + px) * 4;
            sr += prevRgba[so];
            sg += prevRgba[so + 1];
            sb += prevRgba[so + 2];
            sa += prevRgba[so + 3];
            count += 1;
          }
        }
        next[dst] = Math.max(0, Math.min(255, Math.round(sr / count)));
        next[dst + 1] = Math.max(0, Math.min(255, Math.round(sg / count)));
        next[dst + 2] = Math.max(0, Math.min(255, Math.round(sb / count)));
        next[dst + 3] = Math.max(0, Math.min(255, Math.round(sa / count)));
      }
    }
  }
  return { width: nextW, height: nextH, rgba: next };
}

function loadChannelMips(baseDir, baseRel, mipList, expectedRes, expectedSha, { isNormal, isSrgb }) {
  const basePath = path.join(baseDir, baseRel);
  if (!fs.existsSync(basePath)) {
    throw new Error(`Missing surface kit texture file: ${basePath}`);
  }
  const baseBytes = fs.readFileSync(basePath);
  const actualSha = sha256Buffer(baseBytes);
  if (expectedSha && actualSha !== expectedSha) {
    throw new Error(`Surface kit SHA-256 mismatch for ${baseRel}: actual=${actualSha} expected=${expectedSha}`);
  }
  const baseDecoded = decodePngBufferToRgba(baseBytes);
  if (baseDecoded.width !== expectedRes || baseDecoded.height !== expectedRes) {
    throw new Error(`Surface kit resolution mismatch for ${baseRel}: ${baseDecoded.width}x${baseDecoded.height} != ${expectedRes}x${expectedRes}`);
  }
  const mips = [{ level: 0, width: baseDecoded.width, height: baseDecoded.height, rgba: baseDecoded.rgba }];
  const byLevel = new Map((mipList ?? []).map((entry) => [entry.level, entry]));

  let prevW = baseDecoded.width;
  let prevH = baseDecoded.height;
  let prevRgba = baseDecoded.rgba;
  let level = 0;
  while (prevW > 1 || prevH > 1) {
    level += 1;
    const expectedW = Math.max(1, prevW >> 1);
    const expectedH = Math.max(1, prevH >> 1);
    const entry = byLevel.get(level);
    let loaded = null;
    if (entry?.file) {
      const mipPath = path.join(baseDir, entry.file);
      if (fs.existsSync(mipPath)) {
        const decoded = decodePngBufferToRgba(fs.readFileSync(mipPath));
        if (decoded.width === expectedW && decoded.height === expectedH) {
          loaded = { level, width: decoded.width, height: decoded.height, rgba: decoded.rgba };
        }
      }
    }
    if (!loaded) {
      const gen = generateBoxMipFromRgba(prevRgba, prevW, prevH, { isNormal, isSrgb });
      loaded = { level, ...gen };
    }
    mips.push(loaded);
    prevW = loaded.width;
    prevH = loaded.height;
    prevRgba = loaded.rgba;
  }
  return { sha256: actualSha, mips };
}

/**
 * Loads and strictly verifies all 24 compiled surface kit PBR layers + mip pyramids
 * against `surface_kit_array_manifest.json` and `data/asset_standards/surface_binding.v2.json`.
 */
export function loadSurfaceKitPack(repoRoot, options = {}) {
  const manifestPath = path.resolve(repoRoot, options.manifestPath ?? DEFAULT_MANIFEST_REL);
  const bindingPath = path.resolve(repoRoot, options.bindingPath ?? DEFAULT_BINDING_REL);
  const strict = options.strict !== false;

  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Surface kit manifest not found: ${manifestPath}`);
  }
  if (!fs.existsSync(bindingPath)) {
    throw new Error(`Surface binding v2 contract not found: ${bindingPath}`);
  }

  const manifestRaw = fs.readFileSync(manifestPath);
  const bindingRaw = fs.readFileSync(bindingPath);
  const manifestSha256 = sha256Buffer(manifestRaw);
  const bindingSha256 = sha256Buffer(bindingRaw);
  const manifest = JSON.parse(manifestRaw.toString('utf8'));
  const binding = JSON.parse(bindingRaw.toString('utf8'));

  if (strict) {
    if (manifest.schemaVersion !== 2 || binding.schemaVersion !== 2) {
      throw new Error(`Expected schemaVersion 2 for manifest (${manifest.schemaVersion}) and binding (${binding.schemaVersion})`);
    }
    if (manifest.layerCount !== EXPECTED_LAYER_COUNT || binding.layerCount !== EXPECTED_LAYER_COUNT) {
      throw new Error(`Expected ${EXPECTED_LAYER_COUNT} base layers`);
    }
    if (!Array.isArray(manifest.layers) || manifest.layers.length !== EXPECTED_LAYER_COUNT) {
      throw new Error(`Manifest layers[] length must be ${EXPECTED_LAYER_COUNT}`);
    }
    if (!Array.isArray(binding.layers) || binding.layers.length !== EXPECTED_LAYER_COUNT) {
      throw new Error(`Binding v2 layers[] length must be ${EXPECTED_LAYER_COUNT}`);
    }
  }

  const resolution = Number(manifest.resolution ?? 160);
  const baseDir = path.dirname(manifestPath);
  const layers = [];
  let mipCount = 0;
  let mipDims = null;

  for (let i = 0; i < EXPECTED_LAYER_COUNT; i += 1) {
    const mLayer = manifest.layers[i];
    const bLayer = binding.layers[i];
    if (strict) {
      if (mLayer.layerIndex !== i || bLayer.layerIndex !== i) {
        throw new Error(`Layer index mismatch at slot ${i}`);
      }
      if (mLayer.kitId !== bLayer.kitId) {
        throw new Error(`Layer ${i} kitId mismatch: manifest="${mLayer.kitId}" binding="${bLayer.kitId}"`);
      }
      if (mLayer.semanticId !== bLayer.semanticId) {
        throw new Error(`Layer ${i} (${mLayer.kitId}) semanticId mismatch: manifest=${mLayer.semanticId} binding=${bLayer.semanticId}`);
      }
      if (mLayer.orientation !== bLayer.orientation) {
        throw new Error(`Layer ${i} (${mLayer.kitId}) orientation mismatch: manifest="${mLayer.orientation}" binding="${bLayer.orientation}"`);
      }
    }

    const albedoRel = mLayer.textures?.albedo?.file ?? manifest.textureArrays?.surface_albedo?.layers?.[i];
    const normalRel = mLayer.textures?.normal?.file ?? manifest.textureArrays?.surface_normal?.layers?.[i];
    const ormhRel = mLayer.textures?.ormh?.file ?? manifest.textureArrays?.surface_ormh?.layers?.[i];

    const expectedAlbedoSha = strict ? bLayer.textureHashes?.albedo : '';
    const expectedNormalSha = strict ? bLayer.textureHashes?.normal : '';
    const expectedOrmhSha = strict ? bLayer.textureHashes?.ormh : '';

    const albedo = loadChannelMips(baseDir, albedoRel, mLayer.mipFiles?.albedo, resolution, expectedAlbedoSha, { isNormal: false, isSrgb: true });
    const normal = loadChannelMips(baseDir, normalRel, mLayer.mipFiles?.normal, resolution, expectedNormalSha, { isNormal: true, isSrgb: false });
    const ormh = loadChannelMips(baseDir, ormhRel, mLayer.mipFiles?.ormh, resolution, expectedOrmhSha, { isNormal: false, isSrgb: false });

    if (i === 0) {
      mipCount = albedo.mips.length;
      mipDims = albedo.mips.map((m) => [m.width, m.height]);
    } else if (albedo.mips.length !== mipCount || normal.mips.length !== mipCount || ormh.mips.length !== mipCount) {
      throw new Error(`Layer ${i} mip count mismatch`);
    }

    layers.push({
      layerIndex: i,
      kitId: mLayer.kitId,
      semanticId: mLayer.semanticId,
      orientation: mLayer.orientation,
      zones: mLayer.zones ?? bLayer.zones ?? [],
      physicalSizeM: mLayer.physicalSizeM ?? [4, 4],
      albedo,
      normal,
      ormh,
    });
  }

  return {
    manifestPath,
    bindingPath,
    manifestSha256,
    bindingSha256,
    resolution,
    layerCount: layers.length,
    mipCount,
    mipDims,
    tileSizeM: Number(manifest.footprintM?.[0] ?? 4),
    layers,
    summary: {
      manifest_sha256: manifestSha256,
      binding_sha256: bindingSha256,
      layer_count: layers.length,
      resolution,
      mip_count: mipCount,
      tile_size_m: Number(manifest.footprintM?.[0] ?? 4),
      strict_verified: strict,
    },
  };
}

/**
 * Serializes the verified 24-layer texture + mip pyramid into a deterministic
 * binary buffer consumed directly by `round4-cpu.cpp --v5`.
 */
export function encodeSurfaceKitBinaryPack(pack) {
  let pixelBytes = 0;
  for (const [w, h] of pack.mipDims) {
    pixelBytes += w * h * 4;
  }
  const headerBytes = 32;
  const mipTableBytes = pack.mipCount * 8;
  const totalBytes = headerBytes + mipTableBytes + pack.layerCount * 3 * pixelBytes;
  const buf = Buffer.allocUnsafe(totalBytes);

  buf.write(V5_TEXPACK_MAGIC, 0, 8, 'ascii');
  buf.writeUInt32LE(pack.layerCount, 8);
  buf.writeUInt32LE(pack.mipCount, 12);
  buf.writeUInt32LE(pack.resolution, 16);
  buf.writeUInt32LE(3, 20);
  buf.writeUInt32LE(0, 24);
  buf.writeUInt32LE(0, 28);

  let off = headerBytes;
  for (const [w, h] of pack.mipDims) {
    buf.writeUInt32LE(w, off);
    buf.writeUInt32LE(h, off + 4);
    off += 8;
  }

  for (const layer of pack.layers) {
    for (const ch of [layer.albedo, layer.normal, layer.ormh]) {
      for (const mip of ch.mips) {
        buf.set(mip.rgba, off);
        off += mip.rgba.byteLength;
      }
    }
  }
  if (off !== totalBytes) {
    throw new Error(`Surface kit pack write mismatch: ${off} != ${totalBytes}`);
  }
  return buf;
}

export function writeSurfaceKitBinaryPack(pack, outPath) {
  const bytes = encodeSurfaceKitBinaryPack(pack);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const tmpPath = `${outPath}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, bytes);
  fs.renameSync(tmpPath, outPath);
  return { path: outPath, bytes: bytes.length, sha256: sha256Buffer(bytes) };
}

function linkOrCopyFileAtomic(srcPath, dstPath) {
  fs.mkdirSync(path.dirname(dstPath), { recursive: true });
  const tmpPath = `${dstPath}.${process.pid}.${Math.random().toString(16).slice(2)}.tmp`;
  try {
    fs.linkSync(srcPath, tmpPath);
  } catch {
    fs.copyFileSync(srcPath, tmpPath);
  }
  fs.renameSync(tmpPath, dstPath);
}

/**
 * Ensures the verified 24-layer `v5_surface_kits.bin` pack exists at `outPath`,
 * reusing a persistent content-addressed cache keyed by manifest + binding SHA-256
 * (which embeds all 72 texture hashes) so repeated invocations skip decoding 72 PNGs.
 */
export function ensureCachedSurfaceKitBinaryPack(repoRoot, outPath, options = {}) {
  const manifestPath = path.resolve(repoRoot, options.manifestPath ?? DEFAULT_MANIFEST_REL);
  const bindingPath = path.resolve(repoRoot, options.bindingPath ?? DEFAULT_BINDING_REL);
  const strict = options.strict !== false;

  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Surface kit manifest not found: ${manifestPath}`);
  }
  if (!fs.existsSync(bindingPath)) {
    throw new Error(`Surface binding v2 contract not found: ${bindingPath}`);
  }

  const manifestSha256 = sha256Buffer(fs.readFileSync(manifestPath));
  const bindingSha256 = sha256Buffer(fs.readFileSync(bindingPath));
  const cacheKey = sha256Buffer(
    Buffer.from(`${V5_TEXPACK_MAGIC}:${manifestSha256}:${bindingSha256}:${strict ? '1' : '0'}`),
  ).slice(0, 24);
  const cacheDir = process.env.SEED_ROUND4_CPU_CACHE_DIR
    ? path.resolve(process.env.SEED_ROUND4_CPU_CACHE_DIR)
    : path.join(os.tmpdir(), 'seed_round4_cpu_bin');
  const cachedBinPath = path.join(cacheDir, `v5_surface_kits_${cacheKey}.bin`);
  const cachedMetaPath = path.join(cacheDir, `v5_surface_kits_${cacheKey}.meta.json`);

  if (fs.existsSync(cachedBinPath) && fs.existsSync(cachedMetaPath)) {
    try {
      const meta = JSON.parse(fs.readFileSync(cachedMetaPath, 'utf8'));
      const stat = fs.statSync(cachedBinPath);
      if (
        meta?.manifestSha256 === manifestSha256
        && meta?.bindingSha256 === bindingSha256
        && meta?.bytes === stat.size
        && typeof meta?.sha256 === 'string'
        && meta.sha256.length === 64
        && meta?.summary
      ) {
        const header = Buffer.alloc(8);
        const fd = fs.openSync(cachedBinPath, 'r');
        try {
          fs.readSync(fd, header, 0, 8, 0);
        } finally {
          fs.closeSync(fd);
        }
        if (header.toString('ascii') === V5_TEXPACK_MAGIC) {
          if (path.resolve(cachedBinPath) !== path.resolve(outPath)) {
            linkOrCopyFileAtomic(cachedBinPath, outPath);
          }
          return {
            summary: meta.summary,
            texPackInfo: { path: outPath, bytes: meta.bytes, sha256: meta.sha256, cacheHit: true },
          };
        }
      }
    } catch {
      // Fall through and rebuild cache cleanly on any partial/corrupt entry.
    }
  }

  const pack = loadSurfaceKitPack(repoRoot, options);
  const bytes = encodeSurfaceKitBinaryPack(pack);
  const packSha = sha256Buffer(bytes);

  fs.mkdirSync(cacheDir, { recursive: true });
  const tmpBin = `${cachedBinPath}.${process.pid}.${Math.random().toString(16).slice(2)}.tmp`;
  fs.writeFileSync(tmpBin, bytes);
  fs.renameSync(tmpBin, cachedBinPath);

  const metaPayload = {
    manifestSha256,
    bindingSha256,
    bytes: bytes.length,
    sha256: packSha,
    summary: pack.summary,
  };
  const tmpMeta = `${cachedMetaPath}.${process.pid}.${Math.random().toString(16).slice(2)}.tmp`;
  fs.writeFileSync(tmpMeta, `${JSON.stringify(metaPayload, null, 2)}\n`);
  fs.renameSync(tmpMeta, cachedMetaPath);

  if (path.resolve(cachedBinPath) !== path.resolve(outPath)) {
    linkOrCopyFileAtomic(cachedBinPath, outPath);
  }
  return {
    summary: pack.summary,
    texPackInfo: { path: outPath, bytes: bytes.length, sha256: packSha, cacheHit: false },
  };
}

/**
 * Loads and strictly verifies all 24 compiled interior PBR layers + mip pyramids
 * against `interior_kit_array_manifest.json` and `data/asset_standards/interior_binding.v1.json`.
 */
export function loadInteriorKitPack(repoRoot, options = {}) {
  const manifestPath = path.resolve(repoRoot, options.manifestPath ?? DEFAULT_INTERIOR_MANIFEST_REL);
  const bindingPath = path.resolve(repoRoot, options.bindingPath ?? DEFAULT_INTERIOR_BINDING_REL);
  const strict = options.strict !== false;

  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Interior kit manifest not found: ${manifestPath}`);
  }
  if (!fs.existsSync(bindingPath)) {
    throw new Error(`Interior binding v1 contract not found: ${bindingPath}`);
  }

  const manifestRaw = fs.readFileSync(manifestPath);
  const bindingRaw = fs.readFileSync(bindingPath);
  const manifestSha256 = sha256Buffer(manifestRaw);
  const bindingSha256 = sha256Buffer(bindingRaw);
  const manifest = JSON.parse(manifestRaw.toString('utf8'));
  const binding = JSON.parse(bindingRaw.toString('utf8'));

  if (strict) {
    if (manifest.schemaVersion !== 1 || binding.schemaVersion !== 1) {
      throw new Error(`Expected schemaVersion 1 for interior manifest/binding`);
    }
    if (manifest.bindingContractId !== 'seed_interior_binding_v1' || binding.contractId !== 'seed_interior_binding_v1') {
      throw new Error(`Interior contractId mismatch`);
    }
    if (!manifest.isolatedArray || !binding.isolatedArray || !manifest.forbidBaseLayerOverwrite || !manifest.forbidFacadeLayerOverwrite) {
      throw new Error(`Interior isolation flags must be true`);
    }
    if (manifest.layerCount !== EXPECTED_LAYER_COUNT || binding.layerCount !== EXPECTED_LAYER_COUNT) {
      throw new Error(`Expected ${EXPECTED_LAYER_COUNT} interior layers`);
    }
  }

  const resolution = Number(manifest.resolution ?? 320);
  const baseDir = path.dirname(manifestPath);
  const layers = [];
  let mipCount = 0;
  let mipDims = null;

  for (let i = 0; i < EXPECTED_LAYER_COUNT; i += 1) {
    const mLayer = manifest.layers[i];
    const bLayer = binding.layers[i];
    if (strict && (mLayer.layerIndex !== i || bLayer.layerIndex !== i || mLayer.kitId !== bLayer.kitId)) {
      throw new Error(`Interior layer ${i} mismatch between manifest and binding`);
    }
    const albedoRel = mLayer.textures?.albedo?.file ?? manifest.textureArrays?.interior_albedo?.layers?.[i];
    const normalRel = mLayer.textures?.normal?.file ?? manifest.textureArrays?.interior_normal?.layers?.[i];
    const ormhRel = mLayer.textures?.ormh?.file ?? manifest.textureArrays?.interior_ormh?.layers?.[i];
    const albedo = loadChannelMips(baseDir, albedoRel, mLayer.mipFiles?.albedo, resolution, strict ? bLayer.textureHashes?.albedo : '', { isNormal: false, isSrgb: true });
    const normal = loadChannelMips(baseDir, normalRel, mLayer.mipFiles?.normal, resolution, strict ? bLayer.textureHashes?.normal : '', { isNormal: true, isSrgb: false });
    const ormh = loadChannelMips(baseDir, ormhRel, mLayer.mipFiles?.ormh, resolution, strict ? bLayer.textureHashes?.ormh : '', { isNormal: false, isSrgb: false });

    if (i === 0) {
      mipCount = albedo.mips.length;
      mipDims = albedo.mips.map((m) => [m.width, m.height]);
    }
    layers.push({
      layerIndex: i,
      kitId: mLayer.kitId,
      slotKind: mLayer.slotKind,
      semanticId: mLayer.semanticId,
      physicalSizeM: mLayer.physicalSizeM ?? [4, 4],
      albedo,
      normal,
      ormh,
    });
  }

  return {
    manifestPath,
    bindingPath,
    manifestSha256,
    bindingSha256,
    resolution,
    layerCount: layers.length,
    mipCount,
    mipDims,
    tileSizeM: Number(manifest.footprintM?.[0] ?? 4),
    layers,
    summary: {
      contract_id: 'seed_interior_binding_v1',
      manifest_sha256: manifestSha256,
      binding_sha256: bindingSha256,
      layer_count: layers.length,
      resolution,
      mip_count: mipCount,
      tile_size_m: Number(manifest.footprintM?.[0] ?? 4),
      strict_verified: strict,
    },
  };
}

/**
 * Ensures the verified 24-layer `interior_kits.bin` pack exists at `outPath`,
 * using a persistent content-addressed cache keyed by manifest + binding SHA-256.
 */
export function ensureCachedInteriorKitBinaryPack(repoRoot, outPath, options = {}) {
  const manifestPath = path.resolve(repoRoot, options.manifestPath ?? DEFAULT_INTERIOR_MANIFEST_REL);
  const bindingPath = path.resolve(repoRoot, options.bindingPath ?? DEFAULT_INTERIOR_BINDING_REL);
  const strict = options.strict !== false;

  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Interior kit manifest not found: ${manifestPath}`);
  }
  if (!fs.existsSync(bindingPath)) {
    throw new Error(`Interior binding v1 contract not found: ${bindingPath}`);
  }

  const manifestSha256 = sha256Buffer(fs.readFileSync(manifestPath));
  const bindingSha256 = sha256Buffer(fs.readFileSync(bindingPath));
  const cacheKey = sha256Buffer(
    Buffer.from(`INTERIOR:${V5_TEXPACK_MAGIC}:${manifestSha256}:${bindingSha256}:${strict ? '1' : '0'}`),
  ).slice(0, 24);
  const cacheDir = process.env.SEED_ROUND4_CPU_CACHE_DIR
    ? path.resolve(process.env.SEED_ROUND4_CPU_CACHE_DIR)
    : path.join(os.tmpdir(), 'seed_round4_cpu_bin');
  const cachedBinPath = path.join(cacheDir, `interior_kits_${cacheKey}.bin`);
  const cachedMetaPath = path.join(cacheDir, `interior_kits_${cacheKey}.meta.json`);

  if (fs.existsSync(cachedBinPath) && fs.existsSync(cachedMetaPath)) {
    try {
      const meta = JSON.parse(fs.readFileSync(cachedMetaPath, 'utf8'));
      const stat = fs.statSync(cachedBinPath);
      if (meta?.manifestSha256 === manifestSha256 && meta?.bindingSha256 === bindingSha256 && meta?.bytes === stat.size && meta?.summary) {
        if (path.resolve(cachedBinPath) !== path.resolve(outPath)) {
          linkOrCopyFileAtomic(cachedBinPath, outPath);
        }
        return {
          summary: meta.summary,
          texPackInfo: { path: outPath, bytes: meta.bytes, sha256: meta.sha256, cacheHit: true },
        };
      }
    } catch {
      // Fall through and rebuild
    }
  }

  const pack = loadInteriorKitPack(repoRoot, options);
  const bytes = encodeSurfaceKitBinaryPack(pack);
  const packSha = sha256Buffer(bytes);
  fs.mkdirSync(cacheDir, { recursive: true });
  const tmpBin = `${cachedBinPath}.${process.pid}.${Math.random().toString(16).slice(2)}.tmp`;
  fs.writeFileSync(tmpBin, bytes);
  fs.renameSync(tmpBin, cachedBinPath);
  const tmpMeta = `${cachedMetaPath}.${process.pid}.${Math.random().toString(16).slice(2)}.tmp`;
  fs.writeFileSync(tmpMeta, `${JSON.stringify({ manifestSha256, bindingSha256, bytes: bytes.length, sha256: packSha, summary: pack.summary }, null, 2)}\n`);
  fs.renameSync(tmpMeta, cachedMetaPath);

  if (path.resolve(cachedBinPath) !== path.resolve(outPath)) {
    linkOrCopyFileAtomic(cachedBinPath, outPath);
  }
  return {
    summary: pack.summary,
    texPackInfo: { path: outPath, bytes: bytes.length, sha256: packSha, cacheHit: false },
  };
}

/**
 * Direct ground-truth reference texel lookup at normalized UV `(u, v)` and mip level `mipLevel`.
 * Matches `filter_nearest_mipmap_anisotropic` + `repeat_enable` on level `mipLevel`.
 */
export function sampleSurfaceKitReference(pack, layerIndex, u, v, mipLevel = 0) {
  const layer = pack.layers[Math.max(0, Math.min(pack.layerCount - 1, Math.round(layerIndex)))];
  const m = Math.max(0, Math.min(pack.mipCount - 1, Math.floor(mipLevel)));
  const aMip = layer.albedo.mips[m];
  const nMip = layer.normal.mips[m];
  const oMip = layer.ormh.mips[m];
  const fu = u - Math.floor(u);
  const fv = v - Math.floor(v);
  const ix = Math.min(aMip.width - 1, Math.max(0, Math.floor(fu * aMip.width)));
  const iy = Math.min(aMip.height - 1, Math.max(0, Math.floor(fv * aMip.height)));
  const off = (iy * aMip.width + ix) * 4;

  const srgb = [aMip.rgba[off], aMip.rgba[off + 1], aMip.rgba[off + 2]];
  const linearAlbedo = [
    srgbByteToLinear(srgb[0]),
    srgbByteToLinear(srgb[1]),
    srgbByteToLinear(srgb[2]),
  ];
  const tangentNormal = decodeTangentNormalBytes(nMip.rgba[off], nMip.rgba[off + 1], nMip.rgba[off + 2]);
  const ormh = [
    oMip.rgba[off] / 255.0,
    oMip.rgba[off + 1] / 255.0,
    oMip.rgba[off + 2] / 255.0,
    oMip.rgba[off + 3] / 255.0,
  ];
  return {
    layerIndex: layer.layerIndex,
    kitId: layer.kitId,
    mipLevel: m,
    texel: [ix, iy],
    srgb,
    linearAlbedo,
    tangentNormal,
    ormh,
  };
}
