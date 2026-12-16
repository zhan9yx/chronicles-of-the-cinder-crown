#!/usr/bin/env node
/**
 * @file scripts/showcase/bake-gallery-diorama.mjs
 * Offline reproducible baker for the 3D Asset Gallery natural sunlit meadow diorama.
 *
 * Uses the project's REAL read-only procedural world-generation modules ONCE locally:
 *   - src/world/generation/WorldRngStreams.js       (deterministic seeded PRNG streams)
 *   - src/world/terrain/SettlementGradingSolver.js  (graded clearing heightfield & warp)
 *   - src/world/terrain/GroundMaterialBlender.js    (courtyard-to-meadow ground splatting)
 *   - src/world/ProceduralBotanicalTrees3D.js       (micro-voxel oaks, spruces, birches, shrubs)
 *   - src/world/InstancedMicroFoliage3D.js          (grass tufts, 3-leaf clover, ferns, wildflowers)
 *   - src/core/VoxelCraftKernel.js                  (26-neighbor Baked AO mossy granite outcrops)
 *
 * Outputs fixed static assets loaded at runtime with ZERO runtime procedural worldgen:
 *   - public/art/gallery-diorama.bin   (quantized indexed binary meshes + deterministic placements)
 *   - public/art/gallery-diorama.json  (manifest & verification metadata)
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import { createRegionRngStreams } from '../../src/world/generation/WorldRngStreams.js';
import { createGradedHeightfield, phaseOf, smooth, warp } from '../../src/world/terrain/SettlementGradingSolver.js';
import { surfaceAt } from '../../src/world/terrain/GroundMaterialBlender.js';
import { buildProceduralTreeMesh3D } from '../../src/world/ProceduralBotanicalTrees3D.js';
import {
  MeadowGrassTuftArchetype,
  ThreeLeafCloverArchetype,
  WoodlandFeatheredFernArchetype,
  AutumnWildChrysanthemumArchetype,
} from '../../src/world/InstancedMicroFoliage3D.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../src/core/VoxelCraftKernel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');

export const GALLERY_DIORAMA_MAGIC = 0x31524447; // 'GDR1' little-endian
export const GALLERY_DIORAMA_VERSION = 1;
export const GALLERY_DIORAMA_SEED = 'cinder_crown_gallery_meadow_v1';
export const CLEARING_FLAT_RADIUS_M = 14.5;
export const OBSTACLE_CLEAR_RADIUS_M = 15.5;
export const CLEARING_FLOOR_Y = -0.025;
export const OUTER_RADIUS_M = 124.0;

const OUTPUT_BIN_PATH = path.join(REPO_ROOT, 'public/art/gallery-diorama.bin');
const OUTPUT_JSON_PATH = path.join(REPO_ROOT, 'public/art/gallery-diorama.json');

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function linearToSrgbByte(linear) {
  const c = clamp(linear, 0, 1);
  const s = c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
  return Math.round(clamp(s, 0, 1) * 255);
}

function srgbToLinear(srgb) {
  const c = clamp(srgb, 0, 1);
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function hexToSrgbBytes(hex) {
  return [(hex >>> 16) & 255, (hex >>> 8) & 255, hex & 255];
}

function mixRgb(a, b, t) {
  const k = clamp(t, 0, 1);
  return [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k,
  ];
}

/**
 * Angle difference wrapped to [-PI, PI].
 */
function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/**
 * Create the deterministic sunlit fantasy-meadow graded heightfield using
 * our real SettlementGradingSolver.createGradedHeightfield & warp functions.
 */
function createDioramaHeightfield() {
  const phase = phaseOf(GALLERY_DIORAMA_SEED);
  const phaseB = phaseOf(`${GALLERY_DIORAMA_SEED}/ridges`);

  const natural = (x, z) => {
    const r = Math.hypot(x, z);
    const theta = Math.atan2(x, z); // 0 = +Z front, 0.68 = default 3/4 camera

    // Gentle sunlit valley toward the front-right camera approach (+Z / +X),
    // scenic rolling meadow hills framing the back-left & side panorama.
    const camAngleDist = Math.abs(angleDiff(theta, 0.58));
    const cameraCorridor = 1 - smooth((camAngleDist - 0.35) / 1.05); // 1 in front-right camera cone, 0 behind
    const backdropBias = 1 - cameraCorridor * 0.72;

    const w1 = warp(x * 0.52, z * 0.52, phase);
    const w2 = warp(x * 0.21 + 14.3, z * 0.21 - 9.7, phaseB);
    const gentleRoll = (w1 * 0.55 + w2 * 0.45) * 1.65;

    // Near countryside rise (r = 16..70m)
    const midRise = smooth((r - 16.5) / 48.0) * (3.2 * backdropBias + 0.9);
    // Distant hillside ring fading softly into horizon fog (r = 66..124m)
    const farRidgeWave = 0.68 + 0.32 * Math.sin(theta * 3.0 + 1.1) * Math.cos(theta * 2.0 - 0.4);
    const farRise = smooth((r - 64.0) / 56.0) * (9.5 * farRidgeWave * (0.45 + 0.55 * backdropBias));

    const y = Math.max(-0.22, midRise + farRise + gentleRoll * smooth((r - 15.0) / 26.0));
    return y;
  };

  // Footpath road segments used by GroundMaterialBlender for organic stone-to-meadow edges
  const roads = [
    { ax: 0, az: 0, bx: 18, bz: 26, widthM: 3.4 },
    { ax: 0, az: 0, bx: -24, bz: -18, widthM: 2.8 },
  ];

  const graded = createGradedHeightfield({
    natural,
    seed: GALLERY_DIORAMA_SEED,
    pads: [
      {
        id: 'gallery_central_plinth',
        x: 0,
        z: 0,
        flatR: 15.0, // strictly flat across all r <= 14.5m and smooth apron out to 15.5m
        blendM: 12.5,
        targetY: CLEARING_FLOOR_Y,
        roads,
      },
    ],
  });

  // Enforce mathematical flatness inside r <= CLEARING_FLAT_RADIUS_M
  const sampleHeight = (x, z) => {
    const r = Math.hypot(x, z);
    if (r <= CLEARING_FLAT_RADIUS_M + 0.25) return CLEARING_FLOOR_Y;
    return graded(x, z);
  };

  return { sampleHeight, phase, roads };
}

/**
 * Build the polar sunlit clearing + rolling meadow + distant hillside terrain mesh.
 * Exact concentric rings at r = 14.5m and r = 15.5m keep the central plinth razor-clean.
 */
function buildTerrainPrototype(heightfield) {
  const { sampleHeight, phase, roads } = heightfield;
  const ringRadii = [
    2.6, 5.5, 8.6, 11.4, 13.4, 14.5, 15.5, 17.5, 20.0, 23.0, 26.5, 30.5, 35.0, 40.0, 46.0, 53.0,
    61.0, 70.0, 81.0, 94.0, 108.0, OUTER_RADIUS_M,
  ];
  const segments = 72;

  const positions = [];
  const colors = []; // sRGB 0..255
  const indices = [];

  const plaza = { x: 0, z: 0, radiusM: 10.6 };
  const fieldCtx = { roads, plaza, phase, waterY: -99 };

  // Bright, cheerful painterly meadow & sunlit limestone palette (sRGB)
  const colStone = [219, 211, 191];
  const colTrim = [201, 191, 165];
  const colGravel = [178, 175, 144];
  const colGrassLush = [120, 166, 80];
  const colGrassSun = [146, 184, 92];
  const colGrassMeadowShade = [94, 142, 68];
  const colHillSlope = [110, 148, 82];
  const colFarRidge = [132, 166, 136];

  const computeTerrainColorSrgb = (x, z, y) => {
    const r = Math.hypot(x, z);
    const splat = surfaceAt(x, z, fieldCtx, y);
    const n1 = warp(x * 0.45, z * 0.45, phase + 1.7);
    const n2 = Math.sin(x * 0.14 + z * 0.11 + phase) * 0.5 + 0.5;

    // Vibrant sunlit meadow grass variation
    let grassRgb = mixRgb(colGrassMeadowShade, colGrassLush, clamp(0.45 + n1 * 0.45, 0, 1));
    grassRgb = mixRgb(grassRgb, colGrassSun, clamp(n2 * 0.48 + clamp((y - 0.8) / 5.5, 0, 0.35), 0, 0.65));

    // Blend real GroundMaterialBlender channels
    let rgb = [
      colStone[0] * splat.stone + colTrim[0] * splat.trim + colGravel[0] * splat.gravel + grassRgb[0] * splat.grass,
      colStone[1] * splat.stone + colTrim[1] * splat.trim + colGravel[1] * splat.gravel + grassRgb[1] * splat.grass,
      colStone[2] * splat.stone + colTrim[2] * splat.trim + colGravel[2] * splat.gravel + grassRgb[2] * splat.grass,
    ];

    // Keep central plinth warm, bright, and evenly toned so 3D exhibits & cast shadows read cleanly
    if (r < 12.5) {
      const centerCalm = 1 - smooth((r - 7.5) / 5.0);
      const subtleStone = mixRgb(colStone, colTrim, 0.25 + 0.12 * n1);
      rgb = mixRgb(rgb, subtleStone, centerCalm * 0.62);
    }

    // Gentle slope rock/moss accent on steeper hills
    const eps = 1.2;
    const dx = (sampleHeight(x + eps, z) - sampleHeight(x - eps, z)) / (2 * eps);
    const dz = (sampleHeight(x, z + eps) - sampleHeight(x, z - eps)) / (2 * eps);
    const slope = Math.hypot(dx, dz);
    if (r > 18 && slope > 0.14) {
      rgb = mixRgb(rgb, colHillSlope, clamp((slope - 0.14) * 2.2, 0, 0.55));
    }

    // Soft atmospheric ridge tint on outer horizon ring (r > 66m)
    const farBlend = smooth((r - 66.0) / 52.0);
    if (farBlend > 0) {
      rgb = mixRgb(rgb, colFarRidge, farBlend * 0.58);
    }

    const tone = clamp(splat.tone, 0.92, 1.07);
    return [
      Math.round(clamp(rgb[0] * tone, 0, 255)),
      Math.round(clamp(rgb[1] * tone, 0, 255)),
      Math.round(clamp(rgb[2] * tone, 0, 255)),
    ];
  };

  // Center vertex (index 0)
  positions.push(0, CLEARING_FLOOR_Y, 0);
  const c0 = computeTerrainColorSrgb(0, 0, CLEARING_FLOOR_Y);
  colors.push(c0[0], c0[1], c0[2]);

  // Concentric rings
  for (let ri = 0; ri < ringRadii.length; ri += 1) {
    const r = ringRadii[ri];
    for (let si = 0; si < segments; si += 1) {
      const ang = (si / segments) * Math.PI * 2;
      const x = Math.sin(ang) * r;
      const z = Math.cos(ang) * r;
      const y = sampleHeight(x, z);
      positions.push(x, y, z);
      const rgb = computeTerrainColorSrgb(x, z, y);
      colors.push(rgb[0], rgb[1], rgb[2]);
    }
  }

  // Inner fan triangles (CCW from +Y looking down)
  for (let si = 0; si < segments; si += 1) {
    const a = 0;
    const b = 1 + si;
    const c = 1 + ((si + 1) % segments);
    indices.push(a, b, c);
  }

  // Ring quad strips
  for (let ri = 0; ri < ringRadii.length - 1; ri += 1) {
    const baseA = 1 + ri * segments;
    const baseB = 1 + (ri + 1) * segments;
    for (let si = 0; si < segments; si += 1) {
      const next = (si + 1) % segments;
      const a0 = baseA + si;
      const a1 = baseA + next;
      const b0 = baseB + si;
      const b1 = baseB + next;
      indices.push(a0, b0, a1);
      indices.push(a1, b0, b1);
    }
  }

  // Compute smooth vertex normals via Three.js BufferGeometry
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const normals = new Float32Array(geo.getAttribute('normal').array);
  geo.dispose();

  return {
    name: 'terrain_meadow_clearing',
    kind: 0,
    isTerrain: true,
    positions: new Float32Array(positions),
    normals,
    colorsSrgb: new Uint8Array(colors),
    indices: new Uint32Array(indices),
  };
}

/**
 * Extract merged raw buffers from a Three.js Group/Mesh whose vertex colors are LINEAR floats
 * (e.g., from ProceduralBotanicalTrees3D), gently brightening sunlit foliage so it sings in daylight.
 */
function extractLinearGroupPrototype(name, kind, group, { liftFoliage = 1.18, yShift = 0 } = {}) {
  group.updateMatrixWorld(true);
  const posList = [];
  const normList = [];
  const colList = [];
  const idxList = [];
  let vertOffset = 0;

  const vPos = new THREE.Vector3();
  const vNorm = new THREE.Vector3();
  const normMat = new THREE.Matrix3();

  group.traverse((child) => {
    if (!child.isMesh || !child.geometry) return;
    const geo = child.geometry;
    const posAttr = geo.getAttribute('position');
    if (!posAttr || posAttr.count === 0) return;

    if (!geo.getAttribute('normal')) geo.computeVertexNormals();
    const normAttr = geo.getAttribute('normal');
    const colAttr = geo.getAttribute('color');
    const idxAttr = geo.index;

    normMat.getNormalMatrix(child.matrixWorld);

    for (let i = 0; i < posAttr.count; i += 1) {
      vPos.fromBufferAttribute(posAttr, i).applyMatrix4(child.matrixWorld);
      vNorm.fromBufferAttribute(normAttr, i).applyMatrix3(normMat).normalize();
      posList.push(vPos.x, vPos.y + yShift, vPos.z);
      normList.push(vNorm.x, vNorm.y, vNorm.z);

      let lr = 0.5;
      let lg = 0.5;
      let lb = 0.5;
      if (colAttr) {
        lr = colAttr.getX(i);
        lg = colAttr.getY(i);
        lb = colAttr.getZ(i);
      }
      // Subtle sunlit lift so botanical foliage reads fresh and airy in bright daylight
      const isGreenish = lg > lr * 1.05 && lg > lb * 1.1;
      const gain = isGreenish ? liftFoliage : 1.08;
      const sr = linearToSrgbByte(lr * gain);
      const sg = linearToSrgbByte(lg * gain);
      const sb = linearToSrgbByte(lb * gain);
      colList.push(sr, sg, sb);
    }

    if (idxAttr) {
      for (let i = 0; i < idxAttr.count; i += 1) {
        idxList.push(vertOffset + idxAttr.getX(i));
      }
    } else {
      for (let i = 0; i < posAttr.count; i += 1) {
        idxList.push(vertOffset + i);
      }
    }
    vertOffset += posAttr.count;
  });

  // Dispose source geometries
  group.traverse((c) => {
    if (c.isMesh && c.geometry) c.geometry.dispose();
  });

  return {
    name,
    kind,
    isTerrain: false,
    positions: new Float32Array(posList),
    normals: new Float32Array(normList),
    colorsSrgb: new Uint8Array(colList),
    indices: new Uint32Array(idxList),
  };
}

/**
 * Sculpt weathered mossy meadow granite outcrops with our real VoxelCraftKernel
 * (26-neighbor Baked Vertex AO) for authentic micro-voxel rock silhouettes.
 */
function buildMossyBoulderPrototype(name, variantSeed, dims) {
  const { sx, sy, sz, voxelSize } = dims;
  const grid = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: voxelSize });
  const cx = (sx - 1) * 0.5;
  const cz = (sz - 1) * 0.5;
  const rx = sx * 0.44;
  const ry = sy * 0.84;
  const rz = sz * 0.44;

  const stonePalette = [0x90968f, 0x838a84, 0x9ea39a, 0x79807c];
  const mossPalette = [0x6f9946, 0x7eab4d, 0x628c3e];

  for (let x = 0; x < sx; x += 1) {
    for (let z = 0; z < sz; z += 1) {
      const nx = (x - cx) / rx;
      const nz = (z - cz) / rz;
      const wobble =
        0.16 * Math.sin(x * 0.72 + variantSeed) * Math.cos(z * 0.68 - variantSeed * 0.5) +
        0.1 * Math.cos((x + z) * 0.48 + variantSeed * 1.3);
      const horiz = nx * nx + nz * nz + wobble;
      if (horiz > 1.0) continue;

      const maxH = Math.max(1, Math.round(ry * Math.sqrt(Math.max(0, 1 - horiz * 0.92))));
      for (let y = 0; y < Math.min(sy, maxH); y += 1) {
        const isTopMoss = y >= maxH - 1 && y >= 1 && (nx + wobble < 0.45);
        const hHash = Math.abs((x * 73856093) ^ (y * 19349663) ^ (z * 83492791) ^ variantSeed);
        const hex = isTopMoss
          ? mossPalette[hHash % mossPalette.length]
          : stonePalette[hHash % stonePalette.length];
        grid.set(x, y, z, hex, isTopMoss ? 'moss' : 'stone');
      }
    }
  }

  const handle = buildCraftAssetHandle(name, grid, { lodLevel: 0 });
  const raw = handle.object3D?.buffers?.[0];
  const positions = new Float32Array(raw.positions.length);
  // Center X/Z and sink slightly (-0.18m) so boulders anchor naturally into hill slopes
  let minX = Infinity, maxX = -Infinity, minY = Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < raw.positions.length; i += 3) {
    if (raw.positions[i] < minX) minX = raw.positions[i];
    if (raw.positions[i] > maxX) maxX = raw.positions[i];
    if (raw.positions[i + 1] < minY) minY = raw.positions[i + 1];
    if (raw.positions[i + 2] < minZ) minZ = raw.positions[i + 2];
    if (raw.positions[i + 2] > maxZ) maxZ = raw.positions[i + 2];
  }
  const midX = (minX + maxX) * 0.5;
  const midZ = (minZ + maxZ) * 0.5;
  for (let i = 0; i < raw.positions.length; i += 3) {
    positions[i] = raw.positions[i] - midX;
    positions[i + 1] = raw.positions[i + 1] - minY - 0.16;
    positions[i + 2] = raw.positions[i + 2] - midZ;
  }

  const normals = new Float32Array(raw.normals);
  // VoxelCraftKernel emits sRGB float colors in [0..1]
  const colorsSrgb = new Uint8Array(raw.colors.length);
  for (let i = 0; i < raw.colors.length; i += 1) {
    colorsSrgb[i] = Math.round(clamp(raw.colors[i], 0, 1) * 255);
  }
  const indices = new Uint32Array(raw.indices);
  handle.dispose();

  return {
    name,
    kind: 3,
    isTerrain: false,
    positions,
    normals,
    colorsSrgb,
    indices,
  };
}

/**
 * Extract micro-foliage prototype from InstancedMicroFoliage3D archetype,
 * baking its palette tint & root-to-tip AO into sRGB vertex colors.
 */
function buildFoliageTuftPrototype(name, ArchetypeCls, tintHex, scaleMul = 1.0) {
  const inst = new ArchetypeCls();
  const geo = inst.buildGeometry();
  if (!geo.getAttribute('normal')) geo.computeVertexNormals();
  const posAttr = geo.getAttribute('position');
  const normAttr = geo.getAttribute('normal');
  const colAttr = geo.getAttribute('color');
  const idxAttr = geo.index;

  const tintRgb = hexToSrgbBytes(tintHex).map((b) => srgbToLinear(b / 255));
  const positions = new Float32Array(posAttr.count * 3);
  const normals = new Float32Array(posAttr.count * 3);
  const colorsSrgb = new Uint8Array(posAttr.count * 3);

  for (let i = 0; i < posAttr.count; i += 1) {
    positions[i * 3] = posAttr.getX(i) * scaleMul;
    positions[i * 3 + 1] = posAttr.getY(i) * scaleMul;
    positions[i * 3 + 2] = posAttr.getZ(i) * scaleMul;
    normals[i * 3] = normAttr.getX(i);
    normals[i * 3 + 1] = normAttr.getY(i);
    normals[i * 3 + 2] = normAttr.getZ(i);

    const aoR = colAttr ? colAttr.getX(i) : 1;
    const aoG = colAttr ? colAttr.getY(i) : 1;
    const aoB = colAttr ? colAttr.getZ(i) : 1;

    // For multi-colored wildflowers (high saturation in colAttr), preserve flower head tint
    const chroma = Math.max(aoR, aoG, aoB) - Math.min(aoR, aoG, aoB);
    if (chroma > 0.12) {
      colorsSrgb[i * 3] = linearToSrgbByte(srgbToLinear(clamp(aoR, 0, 1)) * 1.12);
      colorsSrgb[i * 3 + 1] = linearToSrgbByte(srgbToLinear(clamp(aoG, 0, 1)) * 1.12);
      colorsSrgb[i * 3 + 2] = linearToSrgbByte(srgbToLinear(clamp(aoB, 0, 1)) * 1.12);
    } else {
      const ao = clamp((aoR + aoG + aoB) / 3, 0.25, 1.15);
      colorsSrgb[i * 3] = linearToSrgbByte(tintRgb[0] * ao * 1.25);
      colorsSrgb[i * 3 + 1] = linearToSrgbByte(tintRgb[1] * ao * 1.25);
      colorsSrgb[i * 3 + 2] = linearToSrgbByte(tintRgb[2] * ao * 1.25);
    }
  }

  let indices;
  if (idxAttr) {
    indices = new Uint32Array(idxAttr.count);
    for (let i = 0; i < idxAttr.count; i += 1) indices[i] = idxAttr.getX(i);
  } else {
    indices = new Uint32Array(posAttr.count);
    for (let i = 0; i < posAttr.count; i += 1) indices[i] = i;
  }

  return {
    name,
    kind: 4,
    isTerrain: false,
    positions,
    normals,
    colorsSrgb,
    indices,
  };
}

function measurePrototypeRadiusXZ(proto) {
  let maxR = 0;
  for (let i = 0; i < proto.positions.length; i += 3) {
    const r = Math.hypot(proto.positions[i], proto.positions[i + 2]);
    if (r > maxR) maxR = r;
  }
  return maxR;
}

/**
 * Generate deterministic natural placements around the clearing using WorldRngStreams,
 * leaving the central clearing (r < 15.5m) 100% obstacle-free AND the default front-right
 * camera sightline clean and unobstructed.
 */
function generatePlacements(prototypes, heightfield) {
  const { sampleHeight } = heightfield;
  const rngStreams = createRegionRngStreams({
    worldSeed: GALLERY_DIORAMA_SEED,
    regionId: 'sunlit_gallery_meadow',
    generatorVersion: GALLERY_DIORAMA_VERSION,
  });
  const treeRng = rngStreams.getStream('ecology');
  const rockRng = rngStreams.getStream('terrain');
  const tuftRng = rngStreams.getStream('settlement');

  const protoRadius = prototypes.map(measurePrototypeRadiusXZ);
  const placements = [];
  const occupiedTrees = [];

  const isInCameraSightlineCone = (x, z) => {
    const theta = Math.atan2(x, z);
    // Keep front (+Z, yaw=0) and default 3/4 (+X/+Z, yaw=0.68) sightline wide open for tall trees
    return Math.abs(angleDiff(theta, 0.56)) < 0.78;
  };

  const tryPlace = ({ protoIdx, x, z, rotY, scale, tint, minSpacing, isTall = false }) => {
    const r = Math.hypot(x, z);
    const footprint = protoRadius[protoIdx] * scale;
    // Hard invariant: NO vertex of any placed prop may intrude inside OBSTACLE_CLEAR_RADIUS_M (15.5m)
    if (r - footprint < OBSTACLE_CLEAR_RADIUS_M + 0.35) return false;
    if (r > 70.0) return false;
    if (isTall && isInCameraSightlineCone(x, z) && r < 40.0) return false;

    if (minSpacing > 0) {
      for (const other of occupiedTrees) {
        if (Math.hypot(other.x - x, other.z - z) < minSpacing) return false;
      }
    }

    const y = sampleHeight(x, z);
    placements.push({
      protoIdx,
      x: +x.toFixed(3),
      y: +y.toFixed(3),
      z: +z.toFixed(3),
      rotY: +rotY.toFixed(4),
      scale: +scale.toFixed(3),
      tint,
    });
    if (minSpacing > 0) {
      occupiedTrees.push({ x, z, r: minSpacing });
    }
    return true;
  };

  // Prototype indices:
  // 0: terrain
  // 1: ancient_gnarled_oak
  // 2: towering_alpine_spruce
  // 3: slender_silver_birch
  // 4: orchard_fruit_bearing
  // 5: wild_hawthorn_berry_shrub
  // 6: warm_marigold_meadow_cluster
  // 7: alpine_purple_lavender_shrub
  // 8: mossy_boulder_large
  // 9: mossy_boulder_cluster
  // 10: meadow_grass_tuft
  // 11: three_leaf_clover
  // 12: woodland_feathered_fern
  // 13: wild_chrysanthemum

  // 1. Hero framing trees around the scenic backdrop & outer grove (26 varied trees)
  // Curated hero grove angles framing the back-left (-X, -Z), left (-X), and back-right (+X, -Z) views
  const curatedTrees = [
    // Scenic backdrop left-rear (-X, -Z) seen right behind exhibit from default yaw=0.68
    { protoIdx: 1, ang: -2.55, dist: 25.5, scale: 0.96, tint: [252, 255, 242] },
    { protoIdx: 3, ang: -2.18, dist: 23.0, scale: 0.88, tint: [255, 252, 236] },
    { protoIdx: 2, ang: -2.92, dist: 27.5, scale: 0.94, tint: [244, 255, 246] },
    { protoIdx: 4, ang: -1.82, dist: 22.8, scale: 0.92, tint: [255, 246, 234] },
    { protoIdx: 2, ang: -2.42, dist: 36.5, scale: 1.08, tint: [240, 252, 244] },
    { protoIdx: 1, ang: -1.52, dist: 29.0, scale: 1.02, tint: [250, 255, 240] },
    { protoIdx: 3, ang: -3.05, dist: 38.0, scale: 1.04, tint: [255, 250, 235] },
    // Back-right framing (+X, -Z)
    { protoIdx: 1, ang: 2.68, dist: 26.5, scale: 0.98, tint: [255, 252, 240] },
    { protoIdx: 2, ang: 2.28, dist: 30.5, scale: 1.02, tint: [242, 254, 246] },
    { protoIdx: 3, ang: 1.88, dist: 26.0, scale: 0.90, tint: [255, 254, 240] },
    { protoIdx: 4, ang: 1.54, dist: 28.5, scale: 0.88, tint: [255, 248, 238] },
    // Left flank (-X, +Z)
    { protoIdx: 3, ang: -1.12, dist: 25.0, scale: 0.86, tint: [255, 254, 240] },
    { protoIdx: 2, ang: -0.78, dist: 31.5, scale: 0.96, tint: [246, 255, 246] },
    { protoIdx: 4, ang: -0.45, dist: 28.5, scale: 0.85, tint: [255, 248, 236] },
    // Deeper hillside grove ring (r = 40..62m)
    { protoIdx: 2, ang: -2.72, dist: 48.0, scale: 1.18, tint: [236, 248, 242] },
    { protoIdx: 1, ang: -2.02, dist: 46.5, scale: 1.15, tint: [242, 252, 238] },
    { protoIdx: 2, ang: -1.25, dist: 45.0, scale: 1.12, tint: [238, 250, 244] },
    { protoIdx: 3, ang: 2.95, dist: 49.0, scale: 1.16, tint: [245, 252, 240] },
    { protoIdx: 2, ang: 2.45, dist: 47.0, scale: 1.14, tint: [236, 248, 242] },
    { protoIdx: 1, ang: 1.98, dist: 45.5, scale: 1.10, tint: [246, 254, 240] },
    { protoIdx: 4, ang: 1.38, dist: 44.0, scale: 1.05, tint: [250, 248, 238] },
    { protoIdx: 2, ang: -0.58, dist: 50.0, scale: 1.15, tint: [238, 250, 244] },
    { protoIdx: 1, ang: 0.15, dist: 52.0, scale: 1.06, tint: [246, 254, 240] },
    { protoIdx: 3, ang: 0.92, dist: 51.0, scale: 1.08, tint: [252, 252, 242] },
  ];

  for (const spec of curatedTrees) {
    const jitterAng = (treeRng.next() - 0.5) * 0.08;
    const jitterR = (treeRng.next() - 0.5) * 1.6;
    const ang = spec.ang + jitterAng;
    const r = spec.dist + jitterR;
    tryPlace({
      protoIdx: spec.protoIdx,
      x: Math.sin(ang) * r,
      z: Math.cos(ang) * r,
      rotY: treeRng.next() * Math.PI * 2,
      scale: spec.scale,
      tint: spec.tint,
      minSpacing: 5.4,
      isTall: true,
    });
  }

  // 2. Mossy granite boulders & outcrops clustered naturally near clearing rim & tree bases
  let bouldersPlaced = 0;
  for (let attempt = 0; attempt < 90 && bouldersPlaced < 18; attempt += 1) {
    const ang = (attempt / 18) * Math.PI * 2 + (rockRng.next() - 0.5) * 0.45;
    const r = 19.6 + rockRng.next() * 25.0;
    const x = Math.sin(ang) * r;
    const z = Math.cos(ang) * r;
    if (isInCameraSightlineCone(x, z) && r < 24.5) continue;
    const protoIdx = rockRng.next() < 0.52 ? 8 : 9;
    const scale = 0.85 + rockRng.next() * 0.65;
    const shade = 236 + Math.floor(rockRng.next() * 20);
    if (
      tryPlace({
        protoIdx,
        x,
        z,
        rotY: rockRng.next() * Math.PI * 2,
        scale,
        tint: [shade, Math.min(255, shade + 2), Math.max(220, shade - 4)],
        minSpacing: 3.6,
        isTall: false,
      })
    ) {
      bouldersPlaced += 1;
    }
  }

  // 3. Flowering shrubs (hawthorn, marigold, lavender) around the meadow edge
  let shrubsPlaced = 0;
  for (let attempt = 0; attempt < 110 && shrubsPlaced < 22; attempt += 1) {
    const ang = treeRng.next() * Math.PI * 2;
    const r = 18.8 + treeRng.next() * 25.0;
    const x = Math.sin(ang) * r;
    const z = Math.cos(ang) * r;
    if (isInCameraSightlineCone(x, z) && r < 25.0) continue;
    const roll = treeRng.next();
    const protoIdx = roll < 0.36 ? 5 : roll < 0.70 ? 6 : 7;
    const scale = 0.68 + treeRng.next() * 0.44;
    if (
      tryPlace({
        protoIdx,
        x,
        z,
        rotY: treeRng.next() * Math.PI * 2,
        scale,
        tint: [255, 255, 250],
        minSpacing: 2.8,
        isTall: false,
      })
    ) {
      shrubsPlaced += 1;
    }
  }

  // 4. Lush micro-foliage tufts (grass, 3-leaf clover, woodland ferns, golden wildflowers)
  let tuftsPlaced = 0;
  for (let attempt = 0; attempt < 320 && tuftsPlaced < 150; attempt += 1) {
    const ang = tuftRng.next() * Math.PI * 2;
    const r = 16.4 + Math.pow(tuftRng.next(), 0.85) * 32.0;
    const x = Math.sin(ang) * r;
    const z = Math.cos(ang) * r;
    const roll = tuftRng.next();
    const protoIdx = roll < 0.44 ? 10 : roll < 0.68 ? 11 : roll < 0.82 ? 12 : 13;
    const scale = 0.85 + tuftRng.next() * 0.75;
    const warm = 232 + Math.floor(tuftRng.next() * 24);
    if (
      tryPlace({
        protoIdx,
        x,
        z,
        rotY: tuftRng.next() * Math.PI * 2,
        scale,
        tint: [warm, 252, Math.max(216, warm - 10)],
        minSpacing: 0,
        isTall: false,
      })
    ) {
      tuftsPlaced += 1;
    }
  }

  return placements;
}

function align4(n) {
  return (n + 3) & ~3;
}

/**
 * Serialize terrain + baked procedural prototypes + baked placements into compact GDR1 binary.
 */
function serializeDioramaBinary(prototypes, placements) {
  const encodedProtos = prototypes.map((proto) => {
    const vCount = proto.positions.length / 3;
    const iCount = proto.indices.length;
    const useU32 = vCount > 65535;

    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    for (let i = 0; i < proto.positions.length; i += 3) {
      const x = proto.positions[i];
      const y = proto.positions[i + 1];
      const z = proto.positions[i + 2];
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (z < minZ) minZ = z;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
      if (z > maxZ) maxZ = z;
    }
    const spanX = Math.max(1e-5, maxX - minX);
    const spanY = Math.max(1e-5, maxY - minY);
    const spanZ = Math.max(1e-5, maxZ - minZ);

    const qPos = new Uint16Array(vCount * 3);
    const qNorm = new Int8Array(vCount * 3);
    const qCol = new Uint8Array(proto.colorsSrgb);

    for (let i = 0; i < vCount; i += 1) {
      const o = i * 3;
      qPos[o] = Math.round(clamp((proto.positions[o] - minX) / spanX, 0, 1) * 65535);
      qPos[o + 1] = Math.round(clamp((proto.positions[o + 1] - minY) / spanY, 0, 1) * 65535);
      qPos[o + 2] = Math.round(clamp((proto.positions[o + 2] - minZ) / spanZ, 0, 1) * 65535);

      const nx = proto.normals[o];
      const ny = proto.normals[o + 1];
      const nz = proto.normals[o + 2];
      const nLen = Math.hypot(nx, ny, nz) || 1;
      qNorm[o] = Math.round(clamp(nx / nLen, -1, 1) * 127);
      qNorm[o + 1] = Math.round(clamp(ny / nLen, -1, 1) * 127);
      qNorm[o + 2] = Math.round(clamp(nz / nLen, -1, 1) * 127);
    }

    const idxArr = useU32 ? new Uint32Array(proto.indices) : new Uint16Array(proto.indices);
    const posBytes = align4(qPos.byteLength);
    const normBytes = align4(qNorm.byteLength);
    const colBytes = align4(qCol.byteLength);
    const idxBytes = align4(idxArr.byteLength);

    return {
      proto,
      vCount,
      iCount,
      useU32,
      bboxMin: [minX, minY, minZ],
      bboxMax: [maxX, maxY, maxZ],
      qPos,
      qNorm,
      qCol,
      idxArr,
      totalBytes: 40 + posBytes + normBytes + colBytes + idxBytes,
      posBytes,
      normBytes,
      colBytes,
      idxBytes,
    };
  });

  const placementsBytes = placements.length * 28;
  const totalBytes =
    32 +
    encodedProtos.reduce((acc, p) => acc + p.totalBytes, 0) +
    placementsBytes;

  const buffer = new ArrayBuffer(totalBytes);
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  // Global Header (32 bytes)
  view.setUint32(0, GALLERY_DIORAMA_MAGIC, true);
  view.setUint32(4, GALLERY_DIORAMA_VERSION, true);
  view.setUint32(8, encodedProtos.length, true);
  view.setUint32(12, placements.length, true);
  view.setFloat32(16, CLEARING_FLAT_RADIUS_M, true);
  view.setFloat32(20, OBSTACLE_CLEAR_RADIUS_M, true);
  view.setFloat32(24, CLEARING_FLOOR_Y, true);
  view.setFloat32(28, OUTER_RADIUS_M, true);

  let offset = 32;
  for (const ep of encodedProtos) {
    const flags = (ep.proto.isTerrain ? 1 : 0) | (ep.useU32 ? 2 : 0);
    view.setUint32(offset + 0, ep.vCount, true);
    view.setUint32(offset + 4, ep.iCount, true);
    view.setUint32(offset + 8, flags, true);
    view.setUint32(offset + 12, ep.proto.kind >>> 0, true);
    view.setFloat32(offset + 16, ep.bboxMin[0], true);
    view.setFloat32(offset + 20, ep.bboxMin[1], true);
    view.setFloat32(offset + 24, ep.bboxMin[2], true);
    view.setFloat32(offset + 28, ep.bboxMax[0], true);
    view.setFloat32(offset + 32, ep.bboxMax[1], true);
    view.setFloat32(offset + 36, ep.bboxMax[2], true);
    offset += 40;

    bytes.set(new Uint8Array(ep.qPos.buffer), offset);
    offset += ep.posBytes;
    bytes.set(new Uint8Array(ep.qNorm.buffer), offset);
    offset += ep.normBytes;
    bytes.set(ep.qCol, offset);
    offset += ep.colBytes;
    bytes.set(new Uint8Array(ep.idxArr.buffer), offset);
    offset += ep.idxBytes;
  }

  for (const pl of placements) {
    view.setUint32(offset + 0, pl.protoIdx >>> 0, true);
    view.setFloat32(offset + 4, pl.x, true);
    view.setFloat32(offset + 8, pl.y, true);
    view.setFloat32(offset + 12, pl.z, true);
    view.setFloat32(offset + 16, pl.rotY, true);
    view.setFloat32(offset + 20, pl.scale, true);
    bytes[offset + 24] = pl.tint[0];
    bytes[offset + 25] = pl.tint[1];
    bytes[offset + 26] = pl.tint[2];
    bytes[offset + 27] = 255;
    offset += 28;
  }

  return Buffer.from(buffer);
}

/**
 * Verify hard spatial invariants on the baked scene before writing to disk.
 */
function verifyBakedInvariants(prototypes, placements) {
  const terrain = prototypes[0];
  let maxClearingDeltaY = 0;
  for (let i = 0; i < terrain.positions.length; i += 3) {
    const r = Math.hypot(terrain.positions[i], terrain.positions[i + 2]);
    if (r <= CLEARING_FLAT_RADIUS_M + 1e-4) {
      const dy = Math.abs(terrain.positions[i + 1] - CLEARING_FLOOR_Y);
      if (dy > maxClearingDeltaY) maxClearingDeltaY = dy;
    }
  }
  if (maxClearingDeltaY > 1e-4) {
    throw new Error(`Central clearing flatness violated: maxDeltaY=${maxClearingDeltaY}`);
  }

  let minObstacleVertexRadius = Infinity;
  let totalExpandedVertices = terrain.positions.length / 3;
  let totalExpandedTriangles = terrain.indices.length / 3;

  for (const pl of placements) {
    const proto = prototypes[pl.protoIdx];
    const cosY = Math.cos(pl.rotY);
    const sinY = Math.sin(pl.rotY);
    const vCount = proto.positions.length / 3;
    totalExpandedVertices += vCount;
    totalExpandedTriangles += proto.indices.length / 3;

    for (let i = 0; i < proto.positions.length; i += 3) {
      const lx = proto.positions[i] * pl.scale;
      const lz = proto.positions[i + 2] * pl.scale;
      const wx = pl.x + lx * cosY + lz * sinY;
      const wz = pl.z - lx * sinY + lz * cosY;
      const wr = Math.hypot(wx, wz);
      if (wr < minObstacleVertexRadius) minObstacleVertexRadius = wr;
    }
  }

  if (minObstacleVertexRadius < OBSTACLE_CLEAR_RADIUS_M) {
    throw new Error(
      `Obstacle intruded into central clearing: minVertexRadius=${minObstacleVertexRadius.toFixed(3)}m < ${OBSTACLE_CLEAR_RADIUS_M}m`
    );
  }

  return {
    maxClearingDeltaY: +maxClearingDeltaY.toFixed(6),
    minObstacleVertexRadiusM: +minObstacleVertexRadius.toFixed(3),
    expandedVertices: totalExpandedVertices,
    expandedTriangles: totalExpandedTriangles,
  };
}

export function bakeGalleryDiorama({ writeFiles = true } = {}) {
  const heightfield = createDioramaHeightfield();
  const terrainProto = buildTerrainPrototype(heightfield);

  const treeSpecs = [
    ['ancient_gnarled_oak', 1107, 0.39, 0.78, -0.78],
    ['towering_alpine_spruce', 2209, 0.41, 0.68, -0.78],
    ['slender_silver_birch', 2026, 0.36, 0.80, -0.62],
    ['orchard_fruit_bearing', 4417, 0.35, 0.82, -0.58],
  ];
  const shrubSpecs = [
    ['wild_hawthorn_berry_shrub', 5521, 0.28, 0.68, -0.45],
    ['warm_marigold_meadow_cluster', 6623, 0.24, 0.65, -0.35],
    ['alpine_purple_lavender_shrub', 7727, 0.24, 0.62, -0.35],
  ];

  const prototypes = [terrainProto];

  for (const [speciesId, seed, voxelSize, scale, yShift] of treeSpecs) {
    const g = buildProceduralTreeMesh3D(speciesId, seed, {
      voxelSize,
      scale,
      successionRole: 'mature',
      useCache: false,
    });
    prototypes.push(extractLinearGroupPrototype(speciesId, 1, g, { liftFoliage: 1.28, yShift }));
  }

  for (const [speciesId, seed, voxelSize, scale, yShift] of shrubSpecs) {
    const g = buildProceduralTreeMesh3D(speciesId, seed, { voxelSize, scale, useCache: false });
    prototypes.push(extractLinearGroupPrototype(speciesId, 2, g, { liftFoliage: 1.24, yShift }));
  }

  prototypes.push(
    buildMossyBoulderPrototype('mossy_boulder_large', 8831, { sx: 14, sy: 8, sz: 11, voxelSize: 0.24 }),
    buildMossyBoulderPrototype('mossy_boulder_cluster', 9941, { sx: 10, sy: 6, sz: 9, voxelSize: 0.22 }),
    buildFoliageTuftPrototype('meadow_grass_tuft', MeadowGrassTuftArchetype, 0x76ad49, 1.45),
    buildFoliageTuftPrototype('three_leaf_clover', ThreeLeafCloverArchetype, 0x6ea64a, 1.5),
    buildFoliageTuftPrototype('woodland_feathered_fern', WoodlandFeatheredFernArchetype, 0x619944, 1.45),
    buildFoliageTuftPrototype('wild_chrysanthemum', AutumnWildChrysanthemumArchetype, 0xe8c958, 1.45)
  );

  const placements = generatePlacements(prototypes, heightfield);
  const verified = verifyBakedInvariants(prototypes, placements);
  const binary = serializeDioramaBinary(prototypes, placements);
  const gzipped = zlib.gzipSync(binary, { level: 9 });
  const sha256 = crypto.createHash('sha256').update(binary).digest('hex');

  const manifest = {
    schemaVersion: GALLERY_DIORAMA_VERSION,
    format: 'GDR1',
    binaryFile: 'gallery-diorama.bin',
    seed: GALLERY_DIORAMA_SEED,
    sha256,
    clearingFlatRadiusM: CLEARING_FLAT_RADIUS_M,
    obstacleClearRadiusM: OBSTACLE_CLEAR_RADIUS_M,
    clearingFloorY: CLEARING_FLOOR_Y,
    outerRadiusM: OUTER_RADIUS_M,
    runtimeDrawCalls: 2,
    rawBytes: binary.byteLength,
    gzipBytes: gzipped.byteLength,
    prototypeCount: prototypes.length,
    placementCount: placements.length,
    expandedVertices: verified.expandedVertices,
    expandedTriangles: verified.expandedTriangles,
    minObstacleVertexRadiusM: verified.minObstacleVertexRadiusM,
    maxClearingDeltaY: verified.maxClearingDeltaY,
    worldgenModulesReused: [
      'src/world/generation/WorldRngStreams.js',
      'src/world/terrain/SettlementGradingSolver.js',
      'src/world/terrain/GroundMaterialBlender.js',
      'src/world/ProceduralBotanicalTrees3D.js',
      'src/world/InstancedMicroFoliage3D.js',
      'src/core/VoxelCraftKernel.js',
    ],
    prototypes: prototypes.map((p, idx) => ({
      index: idx,
      name: p.name,
      kind: p.kind,
      vertices: p.positions.length / 3,
      triangles: p.indices.length / 3,
    })),
  };

  if (writeFiles) {
    fs.mkdirSync(path.dirname(OUTPUT_BIN_PATH), { recursive: true });
    fs.writeFileSync(OUTPUT_BIN_PATH, binary);
    fs.writeFileSync(OUTPUT_JSON_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  }

  return { binary, manifest };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const { manifest } = bakeGalleryDiorama({ writeFiles: true });
  console.log(
    `[bake-gallery-diorama] Baked ${manifest.binaryFile}: ` +
      `${(manifest.rawBytes / 1024).toFixed(1)} KB raw / ${(manifest.gzipBytes / 1024).toFixed(1)} KB gzip | ` +
      `${manifest.prototypeCount} prototypes, ${manifest.placementCount} placements | ` +
      `expanded ${manifest.expandedVertices.toLocaleString()} verts, ${manifest.expandedTriangles.toLocaleString()} tris | ` +
      `minObstacleR=${manifest.minObstacleVertexRadiusM}m | sha256=${manifest.sha256.slice(0, 12)}`
  );
}
