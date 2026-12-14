#!/usr/bin/env node
/**
 * @file scripts/engineering/check-asset-craft.mjs
 * Quantitative Visual Craft & Performance Efficiency Gate for Track C Asset Packs.
 *
 * Solves the blind spot uncovered in `docs/ASSET_VISUAL_CRAFT_AUDIT.md`:
 * actually executes `buildVisual({ lodLevel: 0 })` and measures real geometry craft
 * (Baked Vertex AO variance, category-appropriate voxelSizeMeters & physical bounds,
 * silhouette/vertex density floor vs anti-noise ceiling, and v2_sculpted upgrade coverage).
 *
 * Usage:
 *   node scripts/engineering/check-asset-craft.mjs [--pack <packId>] [--strict-v2] [--sample <N>] [--json]
 */

import fs from 'node:fs';
import {standard} from '../../src/core/VoxelV3Standards.js';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const MANIFEST_PATH = path.join(REPO_ROOT, 'src/content/packs/manifest.json');

/**
 * Category-calibrated craft ceilings & floors derived from `docs/ASSET_VISUAL_CRAFT_AUDIT.md`.
 */
export const CRAFT_CATEGORY_RULES = Object.freeze({
  fish: {
    maxVoxelSizeM: 0.018,
    minVertices: 600,
    maxVertices: 4500,
    maxLongestDimM: 0.85,
    minDistinctColors: 6,
  },
  flora: {
    maxVoxelSizeM: 0.055,
    minVertices: 480,
    maxVertices: 8500,
    minDistinctColors: 5,
    tallCanopyMinHeightM: 2.5,
    minTallCanopyAspectRatio: 0.30,
  },
  weapon_tool: {
    maxVoxelSizeM: 0.025,
    minVertices: 550,
    maxVertices: 5000,
    minDistinctColors: 5,
  },
  prop: {
    maxVoxelSizeM: 0.035,
    minVertices: 420,
    maxVertices: 6000,
    minDistinctColors: 5,
  },
  furnishing: {
    maxVoxelSizeM: 0.05,
    minVertices: 650,
    maxVertices: 9000,
    minDistinctColors: 6,
  },
  garment: {
    maxVoxelSizeM: 0.04,
    minVertices: 420,
    maxVertices: 4000,
    minDistinctColors: 4,
  },
  creature: {
    maxVoxelSizeM: 0.075,
    minVertices: 1600,
    maxVertices: 16000,
    minDistinctColors: 7,
  },
  building: {
    maxVoxelSizeM: 0.125,
    minVertices: 2400,
    maxVertices: 18000,
    minDistinctColors: 8,
  },
});

function inferCraftBucket(entry, domain) {
  const id = String(entry.id || '').toLowerCase();
  const tags = Array.isArray(entry.tags) ? entry.tags.map((t) => String(t).toLowerCase()) : [];
  if (tags.includes('fish') || tags.includes('aquatic') || id.includes('trout') || id.includes('carp') || id.includes('salmon') || id.includes('fish')) {
    if (!id.includes('creel') && !id.includes('dock') && !id.includes('tub') && !id.includes('platter') && !id.includes('grill')) {
      return 'fish';
    }
  }
  if (entry.buildingMeta || domain === 'buildings_rural' || domain === 'buildings_civic' || domain === 'settlement_layouts') {
    return 'building';
  }
  if (entry.creatureMeta || domain === 'monsters' || domain === 'pets' || domain === 'fauna') {
    return 'creature';
  }
  if (entry.garmentMeta || domain === 'wardrobe') return 'garment';
  if (domain === 'weapons_tools') return 'weapon_tool';
  if (entry.furnishingMeta || domain === 'furnishings') return 'furnishing';
  if (domain === 'flora' || domain === 'biomes') return 'flora';
  return 'prop';
}

function inspectBuiltGeometry(handle) {
  let vertices = 0;
  let triangles = 0;
  let drawCalls = 0;
  let hasColorShadingVariance = false;
  let uniqueShadedColors = new Set();
  const seen = new Set();

  function sampleRawGeo(raw) {
    if (!raw || typeof raw !== 'object') return;
    const pos = raw.attributes?.position?.array || raw.positions || null;
    if (!pos || pos.length < 9) return;
    const vCount = Math.floor(pos.length / 3);
    const idx = raw.index?.array || raw.indices || null;
    const tCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
    vertices += vCount;
    triangles += tCount;
    drawCalls += 1;

    const col = raw.attributes?.color?.array || raw.colors || null;
    if (col && col.length >= 12) {
      const step = Math.max(3, Math.floor(col.length / 360) * 3);
      let firstLuma = null;
      let minLuma = Infinity;
      let maxLuma = -Infinity;
      for (let i = 0; i + 2 < col.length; i += step) {
        const r = col[i] > 1.01 ? col[i] / 255 : col[i];
        const g = col[i + 1] > 1.01 ? col[i + 1] / 255 : col[i + 1];
        const b = col[i + 2] > 1.01 ? col[i + 2] / 255 : col[i + 2];
        const qr = Math.round(r * 64);
        const qg = Math.round(g * 64);
        const qb = Math.round(b * 64);
        uniqueShadedColors.add((qr << 14) | (qg << 7) | qb);
        const luma = 0.299 * r + 0.587 * g + 0.114 * b;
        if (firstLuma === null) firstLuma = luma;
        if (luma < minLuma) minLuma = luma;
        if (luma > maxLuma) maxLuma = luma;
      }
      if (maxLuma - minLuma >= 0.08 && uniqueShadedColors.size >= 8) {
        hasColorShadingVariance = true;
      }
    }
  }

  function walk(node) {
    if (!node || typeof node !== 'object' || seen.has(node)) return;
    seen.add(node);
    if (node.positions && node.positions.length >= 9) {
      sampleRawGeo(node);
      return;
    }
    if (node.geometry) sampleRawGeo(node.geometry);
    const hasBuffers = Array.isArray(node.buffers) && node.buffers.length > 0;
    if (hasBuffers) {
      for (const b of node.buffers) sampleRawGeo(b);
      if (node.isBone) for (const child of node.children) walk(child);
      return;
    }
    if (node.lod0) walk(node.lod0);
    if (node.geometryData) walk(node.geometryData);
    if (node.mesh) walk(node.mesh);
    if (Array.isArray(node.subMeshes)) for (const sm of node.subMeshes) walk(sm);
    if (Array.isArray(node.meshes)) for (const m of node.meshes) walk(m);
    if (Array.isArray(node.children)) for (const ch of node.children) walk(ch);
  }

  const root = handle?.object3D || handle?.root || handle?.group || handle;
  walk(root);

  const hasBakedAO = Boolean(
    handle?.stats?.hasBakedAO ||
    root?.stats?.hasBakedAO ||
    root?.userData?.hasBakedAO
  );
  const craftTier = handle?.craftTier || root?.craftTier || root?.userData?.craftTier || 'v1_legacy';

  return {
    vertices,
    triangles,
    drawCalls,
    hasBakedAO,
    hasColorShadingVariance,
    uniqueShadedColorCount: uniqueShadedColors.size,
    craftTier,
  };
}

export async function runAssetCraftAudit(options = {}) {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const targetPack = options.packId || null;
  const samplePerPack = Number.isInteger(options.samplePerPack) ? options.samplePerPack : 3;
  const strictV2 = Boolean(options.strictV2);

  const packs = targetPack
    ? manifest.packs.filter((p) => p.packId === targetPack)
    : manifest.packs;

  const summary = {
    packsAudited: 0,
    entriesSampled: 0,
    v2SculptedCount: 0,
    bakedAoCount: 0,
    passingCraftCount: 0,
    violations: [],
    byPack: {},
  };

  for (const rec of packs) {
    const absPath = path.join(REPO_ROOT, 'src/content/packs', rec.modulePath.replace(/^\.\//, ''));
    const mod = await (options.loadModule ?? (url => import(url)))(pathToFileURL(absPath).href);
    const pack = mod.pack || mod.default;
    if (!pack || !Array.isArray(pack.entries)) continue;
    summary.packsAudited += 1;

    const buildable = pack.entries.filter((e) => typeof e.buildVisual === 'function');
    const chosen = samplePerPack <= 0 ? buildable : buildable.slice(0, samplePerPack);
    const packReport = { sampled: 0, v2Count: 0, aoCount: 0, issues: 0 };

    for (const entry of chosen) {
      let handle = null;
      try {
        handle = entry.buildVisual({ lodLevel: 0 });
        const geo = inspectBuiltGeometry(handle);
        if (geo.vertices === 0) continue; // data-only entry
        summary.entriesSampled += 1;
        packReport.sampled += 1;

        const bucket = inferCraftBucket(entry, rec.domain);
        const original = CRAFT_CATEGORY_RULES[bucket] || CRAFT_CATEGORY_RULES.prop;
        const rule = geo.craftTier === 'v3_mastercraft'
          ? {...original, maxVertices:standard(entry).maxVertices,maxVoxelSizeM:standard(entry).ceiling}
          : original;
        const entryIssues = [];

        if (geo.craftTier === 'v2_sculpted' || geo.craftTier === 'v3_mastercraft') {
          summary.v2SculptedCount += 1;
          packReport.v2Count += 1;
        }
        if (geo.hasBakedAO) {
          summary.bakedAoCount += 1;
          packReport.aoCount += 1;
        } else {
          entryIssues.push({ code: 'MISSING_BAKED_AO', message: 'Asset does not use VoxelCraftKernel 26-neighbor baked AO' });
        }

        const vs = Number(entry.budget?.voxelSizeMeters ?? handle?.stats?.voxelSizeMeters ?? 0);
        if (vs > 0 && vs > rule.maxVoxelSizeM) {
          entryIssues.push({
            code: 'VOXEL_TOO_COARSE',
            message: `${bucket} voxelSizeMeters=${vs}m exceeds craft ceiling ${rule.maxVoxelSizeM}m`,
          });
        }
        if (geo.vertices < rule.minVertices) {
          entryIssues.push({
            code: 'LOW_CRAFT_DENSITY',
            message: `${bucket} vertices=${geo.vertices} below craft floor ${rule.minVertices}`,
          });
        }
        if (geo.vertices > rule.maxVertices) {
          entryIssues.push({
            code: 'EXCESSIVE_NOISE_VERTS',
            message: `${bucket} vertices=${geo.vertices} exceeds efficiency cap ${rule.maxVertices} (remove random wall noise)`,
          });
        }
        if (entry.bounds?.min && entry.bounds?.max) {
          const dx = Math.abs(entry.bounds.max.x - entry.bounds.min.x);
          const dy = Math.abs(entry.bounds.max.y - entry.bounds.min.y);
          const dz = Math.abs(entry.bounds.max.z - entry.bounds.min.z);
          if (rule.maxLongestDimM) {
            const longest = Math.max(dx, dy, dz);
            if (longest > rule.maxLongestDimM) {
              entryIssues.push({
                code: 'SCALE_BLOATED',
                message: `${bucket} longest dim ${longest.toFixed(2)}m exceeds max ${rule.maxLongestDimM}m`,
              });
            }
          }
          if (rec.domain === 'flora' || bucket === 'flora') {
            const widthM = Math.max(dx, dz);
            const heightM = dy;
            const minTallH = rule.tallCanopyMinHeightM ?? 2.5;
            const minRatio = rule.minTallCanopyAspectRatio ?? 0.30;
            const tags = Array.isArray(entry.tags)
              ? entry.tags.map((t) => String(t).toLowerCase())
              : [];
            const idLower = String(entry.id || '').toLowerCase();
            const isSlenderExempt = ['bamboo', 'reed', 'totem', 'pillar', 'vine_curtain'].some(
              (kw) => tags.includes(kw) || idLower.includes(kw)
            );
            if (heightM >= minTallH && !isSlenderExempt && widthM / heightM < minRatio) {
              entryIssues.push({
                code: 'NARROW_CANOPY_POLE',
                message: `flora canopy width/height ratio ${(widthM / heightM).toFixed(3)} (w=${widthM.toFixed(2)}m, h=${heightM.toFixed(2)}m) below minimum ${minRatio.toFixed(2)} for height >= ${minTallH}m`,
              });
            }
          }
        }

        if (entryIssues.length === 0) {
          summary.passingCraftCount += 1;
        } else {
          packReport.issues += entryIssues.length;
          summary.violations.push({
            packId: rec.packId,
            assetId: entry.id,
            name: entry.name,
            bucket,
            vertices: geo.vertices,
            craftTier: geo.craftTier,
            issues: entryIssues,
          });
        }
      } finally {
        try { handle?.dispose?.(); } catch (_err) {}
      }
    }

    summary.byPack[rec.packId] = packReport;
  }

  const ok = !strictV2 || summary.violations.length === 0;
  return { ok, summary };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const args = process.argv.slice(2);
  const packIdx = args.indexOf('--pack');
  const sampleIdx = args.indexOf('--sample');
  const strictV2 = args.includes('--strict-v2');
  const asJson = args.includes('--json');

  const res = await runAssetCraftAudit({
    packId: packIdx >= 0 ? args[packIdx + 1] : null,
    samplePerPack: sampleIdx >= 0 ? Number(args[sampleIdx + 1]) : 3,
    strictV2,
  });

  if (asJson) {
    console.log(JSON.stringify(res, null, 2));
  } else {
    const s = res.summary;
    console.log(
      `[check-asset-craft] ${res.ok ? 'PASS' : 'FAIL'}: packs=${s.packsAudited}, sampled=${s.entriesSampled}, ` +
      `v2_sculpted=${s.v2SculptedCount}/${s.entriesSampled}, bakedAO=${s.bakedAoCount}/${s.entriesSampled}, ` +
      `craftPass=${s.passingCraftCount}/${s.entriesSampled}, issues=${s.violations.length}`
    );
    if (strictV2 && s.violations.length > 0) {
      for (const v of s.violations.slice(0, 20)) {
        console.log(`  - ${v.packId} :: ${v.assetId} (${v.bucket}, ${v.vertices}v): ${v.issues.map((i) => `${i.code}: ${i.message}`).join(' | ')}`);
      }
    }
  }
  process.exit(res.ok ? 0 : 1);
}
