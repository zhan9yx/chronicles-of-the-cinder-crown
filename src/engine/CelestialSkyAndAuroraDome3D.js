// src/engine/CelestialSkyAndAuroraDome3D.js
// V18 Wave-4 R4-06 Physical Rayleigh + Ozone Chappuis-Band Atmospheric Scattering,
// Demon-Lord Eclipse Obsidian Solar Occultation & 3D Stepped Micro-Voxel Crimson-Gold Corona Ring,
// Isekai Mana-Aurora Tri-Color Ribbons (Cyan / Emerald / Star-Gold) & Ancient Hexagram Star-Track Watermarks,
// Sakura-Warm Mie Breeze, Sunshower Double-Rainbow Mist Veil, Lightning Internal Cold-White Cloud-Belly Pulse,
// Two-Deck Volumetric Stratocumulus & High Ice-Cirrus Canopy, and Polar Milky Way Star-River Dome
// for 48/64-Chunk (768m..1024m+) Distant Horizons Voxel Vistas (Zero Smooth VFX Low-Poly Additions, 0 GC)

import * as THREE from 'three';
import {
  GLOBAL_SEASON_SHADER_UNIFORMS,
  V18_WEATHER_PROFILE_IDS,
  V18_WEATHER_PROFILES,
  resolveV18WeatherProfileId,
  computeOpticalAntiSolarRainbowState,
} from './SeasonsAndDynamicWeather3D.js';
import {
  DEFAULT_SHADER_QUALITY_TIER,
  SHADER_QUALITY_PRESETS,
  SHADER_QUALITY_TIERS,
  normalizeShaderQualityTier,
} from './ShaderQuality.js';
import { readSurfaceFrame, sameSurfaceFrame } from '../core/asset_runtime/SurfaceFrame.js';

const DISPOSED_RESULT = Object.freeze({ ok: false, reason: 'disposed' });
const APPLIED_RESULT = Object.freeze({ ok: true, applied: true });
const UNCHANGED_RESULT = Object.freeze({ ok: true, applied: false });
const SHELTERED_SKY_RESULT = Object.freeze({ ok: false, reason: 'sheltered_sky_frame' });
const TIER_RANK = Object.freeze({ LOW: 0, MEDIUM: 1, HIGH: 2 });

/**
 * Computes physical horizon haze angular scale (`0.115 .. 0.34` rad) matched to
 * `SceneRenderer3D` Rayleigh `FogExp2` density and `16..64` chunk (`256m..1024m+`) view distance,
 * ensuring `1000m+` `LOD 4` stepped voxel mountain ridges dissolve seamlessly into the sky dome.
 */
export function computeHorizonHazeHeightForAtmosphere(
  fogDensity = 0.00064,
  renderDistanceMeters = 768.0,
  cloudCover = 0.12,
  horizonHazeBoost = 0.0
) {
  const safeMeters = THREE.MathUtils.clamp(Number(renderDistanceMeters) || 768.0, 192.0, 2048.0);
  const safeFog = THREE.MathUtils.clamp(Number(fogDensity) || 0.00064, 0.00018, 0.012);
  const safeCloud = THREE.MathUtils.clamp(Number(cloudCover) || 0.0, 0.0, 1.0);
  const safeBoost = THREE.MathUtils.clamp(Number(horizonHazeBoost) || 0.0, -0.08, 0.40);

  // Normalize optical depth against 48-chunk (768m) Rayleigh baseline (0.00064 * 768 ~ 0.4915)
  const opticalDepth = safeFog * safeMeters;
  const opticalRatio = THREE.MathUtils.clamp(opticalDepth / 0.4915, 0.55, 2.65);

  // At 48..64 chunks (768m..1024m), 120m..185m alpine peaks subtend ~0.12..0.19 rad above horizon
  const distSpanT = THREE.MathUtils.clamp((safeMeters - 256.0) / (1024.0 - 256.0), 0.0, 1.15);
  const baseElevation = THREE.MathUtils.lerp(0.145, 0.195, Math.min(1.0, distSpanT));
  const weatherVeil = Math.pow(opticalRatio, 0.42);

  return THREE.MathUtils.clamp(
    baseElevation * weatherVeil + safeCloud * 0.038 + safeBoost * 0.11,
    0.115,
    0.34
  );
}

/**
 * Canonical 12-Weather V18 Celestial Dome Atmospheric & Spectacle Presets.
 */
export const CELESTIAL_V18_SKY_PRESETS_12 = Object.freeze({
  clear_radiant_breeze: Object.freeze({
    weatherId: 'clear_radiant_breeze',
    zenithHex: '#235a9e',
    midSkyHex: '#568ec4',
    horizonHex: '#739cc4',
    sunGlowHex: '#ffd29a',
    mieTintHex: '#ffe4bc',
    cloudCover: 0.08,
    hostileGloomMix: 0.0,
    eclipseStrength: 0.0,
    manaAuroraTide: 0.0,
    hexagramRuneStrength: 0.0,
    sakuraWarmth: 0.0,
    sunshowerRainbow: 0.0,
  }),
  spring_blossom_petal_gust: Object.freeze({
    weatherId: 'spring_blossom_petal_gust',
    zenithHex: '#2a5fa3',
    midSkyHex: '#6698c9',
    horizonHex: '#82a7cd',
    sunGlowHex: '#ffd6be',
    mieTintHex: '#ffe1ea',
    cloudCover: 0.14,
    hostileGloomMix: 0.0,
    eclipseStrength: 0.0,
    manaAuroraTide: 0.18,
    hexagramRuneStrength: 0.10,
    sakuraWarmth: 0.92,
    sunshowerRainbow: 0.0,
  }),
  summer_sunshower_rainbow_mist: Object.freeze({
    weatherId: 'summer_sunshower_rainbow_mist',
    zenithHex: '#2262a8',
    midSkyHex: '#5a97ca',
    horizonHex: '#78a6ce',
    sunGlowHex: '#ffe0a3',
    mieTintHex: '#fff0c8',
    cloudCover: 0.32,
    hostileGloomMix: 0.0,
    eclipseStrength: 0.0,
    manaAuroraTide: 0.14,
    hexagramRuneStrength: 0.06,
    sakuraWarmth: 0.12,
    sunshowerRainbow: 1.0,
  }),
  monsoon_downpour_storm: Object.freeze({
    weatherId: 'monsoon_downpour_storm',
    zenithHex: '#25394f',
    midSkyHex: '#3e5873',
    horizonHex: '#516f8c',
    sunGlowHex: '#9fb4c7',
    mieTintHex: '#8ea6bd',
    cloudCover: 0.82,
    hostileGloomMix: 0.28,
    eclipseStrength: 0.0,
    manaAuroraTide: 0.0,
    hexagramRuneStrength: 0.0,
    sakuraWarmth: 0.0,
    sunshowerRainbow: 0.0,
  }),
  thunder_tempest_lightning: Object.freeze({
    weatherId: 'thunder_tempest_lightning',
    zenithHex: '#182436',
    midSkyHex: '#283a52',
    horizonHex: '#364a63',
    sunGlowHex: '#8ba4c4',
    mieTintHex: '#7d95b5',
    cloudCover: 0.94,
    hostileGloomMix: 0.46,
    eclipseStrength: 0.0,
    manaAuroraTide: 0.0,
    hexagramRuneStrength: 0.0,
    sakuraWarmth: 0.0,
    sunshowerRainbow: 0.0,
  }),
  autumn_amber_leaf_gale: Object.freeze({
    weatherId: 'autumn_amber_leaf_gale',
    zenithHex: '#245491',
    midSkyHex: '#5b89b8',
    horizonHex: '#7a9ec2',
    sunGlowHex: '#ffc47d',
    mieTintHex: '#ffdba8',
    cloudCover: 0.16,
    hostileGloomMix: 0.0,
    eclipseStrength: 0.0,
    manaAuroraTide: 0.0,
    hexagramRuneStrength: 0.0,
    sakuraWarmth: 0.26,
    sunshowerRainbow: 0.0,
  }),
  dense_valley_spirit_fog: Object.freeze({
    weatherId: 'dense_valley_spirit_fog',
    zenithHex: '#365d82',
    midSkyHex: '#5d84a6',
    horizonHex: '#789ec0',
    sunGlowHex: '#ffe3b5',
    mieTintHex: '#e6f4f1',
    cloudCover: 0.38,
    hostileGloomMix: 0.0,
    eclipseStrength: 0.0,
    manaAuroraTide: 0.22,
    hexagramRuneStrength: 0.14,
    sakuraWarmth: 0.0,
    sunshowerRainbow: 0.16,
  }),
  winter_snowfall_flurry: Object.freeze({
    weatherId: 'winter_snowfall_flurry',
    zenithHex: '#3c5b7c',
    midSkyHex: '#597999',
    horizonHex: '#6f90af',
    sunGlowHex: '#dce9f7',
    mieTintHex: '#e5effa',
    cloudCover: 0.40,
    hostileGloomMix: 0.06,
    eclipseStrength: 0.0,
    manaAuroraTide: 0.0,
    hexagramRuneStrength: 0.0,
    sakuraWarmth: 0.0,
    sunshowerRainbow: 0.0,
  }),
  howling_alpine_blizzard: Object.freeze({
    weatherId: 'howling_alpine_blizzard',
    zenithHex: '#314963',
    midSkyHex: '#476382',
    horizonHex: '#5c7c9e',
    sunGlowHex: '#c8daed',
    mieTintHex: '#d0e0f0',
    cloudCover: 0.88,
    hostileGloomMix: 0.24,
    eclipseStrength: 0.0,
    manaAuroraTide: 0.0,
    hexagramRuneStrength: 0.0,
    sakuraWarmth: 0.0,
    sunshowerRainbow: 0.0,
  }),
  volcanic_cinder_ashfall: Object.freeze({
    weatherId: 'volcanic_cinder_ashfall',
    zenithHex: '#261412',
    midSkyHex: '#3d1d17',
    horizonHex: '#4a1c14',
    sunGlowHex: '#e06d3b',
    mieTintHex: '#c95a2e',
    cloudCover: 0.76,
    hostileGloomMix: 0.72,
    eclipseStrength: 0.22,
    manaAuroraTide: 0.0,
    hexagramRuneStrength: 0.0,
    sakuraWarmth: 0.0,
    sunshowerRainbow: 0.0,
  }),
  isekai_mana_aurora_spore_tide: Object.freeze({
    weatherId: 'isekai_mana_aurora_spore_tide',
    zenithHex: '#0d2b4c',
    midSkyHex: '#1b5876',
    horizonHex: '#2f6e86',
    sunGlowHex: '#ffe59e',
    mieTintHex: '#8ef5e2',
    cloudCover: 0.12,
    hostileGloomMix: 0.0,
    eclipseStrength: 0.0,
    manaAuroraTide: 1.0,
    hexagramRuneStrength: 0.94,
    sakuraWarmth: 0.0,
    sunshowerRainbow: 0.0,
  }),
  eclipse_crimson_miasma: Object.freeze({
    weatherId: 'eclipse_crimson_miasma',
    zenithHex: '#220916',
    midSkyHex: '#4f1728',
    horizonHex: '#4c1828',
    sunGlowHex: '#d9543e',
    mieTintHex: '#b8333a',
    cloudCover: 0.80,
    hostileGloomMix: 0.86,
    eclipseStrength: 1.0,
    manaAuroraTide: 0.0,
    hexagramRuneStrength: 0.36,
    sakuraWarmth: 0.0,
    sunshowerRainbow: 0.0,
  }),
});

/* ============================================================================
 * Pure Micro-Voxel Box Geometry Builders for 3D Demon-Lord Eclipse Corona Ring
 * (100% Pure Stepped & Faceted BufferGeometry — Zero Smooth Geometric Primitives!)
 * ========================================================================== */

function pushSkyMicroVoxelBox(positions, x0, y0, z0, x1, y1, z1) {
  const faces = [
    [x0, y0, z1, x1, y0, z1, x1, y1, z1, x0, y1, z1],
    [x1, y0, z0, x0, y0, z0, x0, y1, z0, x1, y1, z0],
    [x0, y1, z1, x1, y1, z1, x1, y1, z0, x0, y1, z0],
    [x0, y0, z0, x1, y0, z0, x1, y0, z1, x0, y0, z1],
    [x1, y0, z1, x1, y0, z0, x1, y1, z0, x1, y1, z1],
    [x0, y0, z0, x0, y0, z1, x0, y1, z1, x0, y1, z0],
  ];
  for (let i = 0; i < faces.length; i++) {
    const f = faces[i];
    positions.push(
      f[0], f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8],
      f[0], f[1], f[2], f[6], f[7], f[8], f[9], f[10], f[11]
    );
  }
}

function pushSkyVoxelOrientedBarXY(positions, x0, y0, x1, y1, halfW, z0, z1) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.max(1e-5, Math.hypot(dx, dy));
  const nx = (-dy / len) * halfW;
  const ny = (dx / len) * halfW;

  const ax = x0 - nx;
  const ay = y0 - ny;
  const bx = x1 - nx;
  const by = y1 - ny;
  const cx = x1 + nx;
  const cy = y1 + ny;
  const dxp = x0 + nx;
  const dyp = y0 + ny;

  // Front (+Z) & Back (-Z)
  positions.push(
    ax, ay, z1, bx, by, z1, cx, cy, z1,
    ax, ay, z1, cx, cy, z1, dxp, dyp, z1,
    bx, by, z0, ax, ay, z0, dxp, dyp, z0,
    bx, by, z0, dxp, dyp, z0, cx, cy, z0
  );
  // 4 rectangular side walls
  positions.push(
    ax, ay, z0, bx, by, z0, bx, by, z1,
    ax, ay, z0, bx, by, z1, ax, ay, z1,
    bx, by, z0, cx, cy, z0, cx, cy, z1,
    bx, by, z0, cx, cy, z1, bx, by, z1,
    cx, cy, z0, dxp, dyp, z0, dxp, dyp, z1,
    cx, cy, z0, dxp, dyp, z1, cx, cy, z1,
    dxp, dyp, z0, ax, ay, z0, ax, ay, z1,
    dxp, dyp, z0, ax, ay, z1, dxp, dyp, z1
  );
}

function buildMicroVoxelSolidSolarCoreDiscGeometry() {
  // Dense 15x15 100% solid stepped micro-voxel golden-white solar core disc (0 center gap, 0 smooth primitives!)
  const positions = [];
  const step = 0.098;
  const radius = 0.72;
  const eps = 0.0025;
  for (let gx = -7; gx <= 7; gx++) {
    const xCenter = gx * step;
    let spanMin = 99;
    let spanMax = -99;
    for (let gy = -7; gy <= 7; gy++) {
      const yCenter = gy * step;
      if (Math.hypot(xCenter, yCenter) <= radius) {
        if (gy < spanMin) spanMin = gy;
        if (gy > spanMax) spanMax = gy;
      }
    }
    if (spanMin <= spanMax) {
      const y0 = (spanMin - 0.5) * step - eps;
      const y1 = (spanMax + 0.5) * step + eps;
      const x0 = (gx - 0.5) * step - eps;
      const x1 = (gx + 0.5) * step + eps;
      const relief = 0.028 + (1.0 - Math.abs(gx) / 8.0) * 0.024;
      pushSkyMicroVoxelBox(positions, x0, y0, -relief, x1, y1, relief);
    }
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

function buildMicroVoxelSteppedSolarCoronaDiscGeometry(halfGrid = 6, step = 0.19, radius = 1.18, hasCardinalRays = true) {
  // Solid stepped micro-voxel soft solar corona cushion (filled through center, zero hollow ring!)
  const positions = [];
  const eps = 0.002;
  for (let gx = -halfGrid; gx <= halfGrid; gx++) {
    const xCenter = gx * step;
    let spanMin = 99;
    let spanMax = -99;
    for (let gy = -halfGrid; gy <= halfGrid; gy++) {
      const yCenter = gy * step;
      if (Math.hypot(xCenter, yCenter) <= radius) {
        if (gy < spanMin) spanMin = gy;
        if (gy > spanMax) spanMax = gy;
      }
    }
    if (spanMin <= spanMax) {
      const y0 = (spanMin - 0.5) * step - eps;
      const y1 = (spanMax + 0.5) * step + eps;
      const x0 = (gx - 0.5) * step - eps;
      const x1 = (gx + 0.5) * step + eps;
      pushSkyMicroVoxelBox(positions, x0, y0, -0.018, x1, y1, 0.018);
    }
  }
  if (hasCardinalRays) {
    // Subtle stepped voxel corona cardinal & diagonal soft light tabs
    const rTab = radius + step * 0.72;
    const hw = step * 0.65;
    pushSkyMicroVoxelBox(positions, -rTab, -hw, -0.012, rTab, hw, 0.012);
    pushSkyMicroVoxelBox(positions, -hw, -rTab, -0.012, hw, rTab, 0.012);
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

function buildMicroVoxelEclipseObsidianCoreGeometry() {
  // Stepped 11x11 pixel-voxel obsidian lunar occultation disc on XY plane
  const positions = [];
  const step = 0.125;
  const radius = 0.68;
  for (let gx = -5; gx <= 5; gx++) {
    const xCenter = gx * step;
    let spanMin = 99;
    let spanMax = -99;
    for (let gy = -5; gy <= 5; gy++) {
      const yCenter = gy * step;
      if (Math.hypot(xCenter, yCenter) <= radius) {
        if (gy < spanMin) spanMin = gy;
        if (gy > spanMax) spanMax = gy;
      }
    }
    if (spanMin <= spanMax) {
      const y0 = (spanMin - 0.5) * step;
      const y1 = (spanMax + 0.5) * step;
      const x0 = (gx - 0.5) * step;
      const x1 = (gx + 0.5) * step;
      const relief = 0.032 + (1.0 - Math.abs(gx) / 6.0) * 0.028;
      pushSkyMicroVoxelBox(positions, x0, y0, -relief, x1, y1, relief);
    }
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

function buildMicroVoxelEclipseGoldCoronaRingGeometry() {
  // 24-segment stepped micro-voxel dark-gold inner corona ring + inscribed hexagram teeth
  const positions = [];
  const segs = 24;
  const rMid = 0.80;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2.0;
    const a1 = ((i + 1) / segs) * Math.PI * 2.0;
    const wave = (i % 2 === 0 ? 0.038 : -0.018);
    pushSkyVoxelOrientedBarXY(
      positions,
      Math.cos(a0) * (rMid + wave),
      Math.sin(a0) * (rMid + wave),
      Math.cos(a1) * (rMid + wave),
      Math.sin(a1) * (rMid + wave),
      0.068,
      -0.022,
      0.022
    );
    if (i % 2 === 0) {
      const am = (a0 + a1) * 0.5;
      const cx = Math.cos(am) * (rMid + 0.14);
      const cy = Math.sin(am) * (rMid + 0.14);
      pushSkyMicroVoxelBox(positions, cx - 0.048, cy - 0.048, -0.026, cx + 0.048, cy + 0.048, 0.026);
    }
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

function buildMicroVoxelEclipseCrimsonFlareCrownGeometry() {
  // 12 stepped micro-voxel solar prominence flare prongs + crimson outer voxel halo blocks
  const positions = [];
  const prongs = 12;
  for (let p = 0; p < prongs; p++) {
    const ang = (p / prongs) * Math.PI * 2.0;
    const isMajor = p % 3 === 0;
    const tiers = isMajor ? 5 : 3;
    const reach = isMajor ? 0.82 : 0.46;
    for (let t = 0; t < tiers; t++) {
      const f0 = t / tiers;
      const f1 = (t + 1) / tiers;
      const r0 = 0.86 + f0 * reach;
      const r1 = 0.86 + f1 * reach;
      const halfW = (isMajor ? 0.088 : 0.056) * (1.0 - f0 * 0.68);
      pushSkyVoxelOrientedBarXY(
        positions,
        Math.cos(ang) * r0,
        Math.sin(ang) * r0,
        Math.cos(ang) * r1,
        Math.sin(ang) * r1,
        halfW,
        -0.018,
        0.018
      );
    }
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

/**
 * Builds an indexed 6-face normalized Cube-Vault THREE.BufferGeometry (zero smooth geometric primitives,
 * zero polar pinch singularities, zero seam gaps across all 12 cube edges, outward CCW winding compatible
 * with THREE.BackSide interior sky vault rendering).
 */
export function buildCelestialSkyVaultBufferGeometry(radius = 1.0, subdivisions = 24) {
  const segs = Math.max(8, subdivisions | 0);
  const cols = segs + 1;
  const vertsPerFace = cols * cols;
  const totalVerts = vertsPerFace * 6;
  const totalTris = segs * segs * 2 * 6;

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const indices = totalVerts > 65535 ? new Uint32Array(totalTris * 3) : new Uint16Array(totalTris * 3);

  // Six right-handed cube faces where uAxis x vAxis = +normal (outward CCW)
  const faces = [
    { n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] },   // +Z
    { n: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0] }, // -Z
    { n: [1, 0, 0], u: [0, 0, -1], v: [0, 1, 0] },  // +X
    { n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0] },  // -X
    { n: [0, 1, 0], u: [1, 0, 0], v: [0, 0, -1] },  // +Y
    { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] },  // -Y
  ];

  const rSafe = Math.max(0.1, Number(radius) || 1.0);
  let vPtr = 0;
  let iPtr = 0;

  for (let f = 0; f < 6; f++) {
    const face = faces[f];
    const faceBase = vPtr;
    for (let iy = 0; iy <= segs; iy++) {
      const vt = iy / segs;
      const b = Math.tan((vt * 2.0 - 1.0) * (Math.PI * 0.25));
      for (let ix = 0; ix <= segs; ix++) {
        const ut = ix / segs;
        const a = Math.tan((ut * 2.0 - 1.0) * (Math.PI * 0.25));

        const rx = face.n[0] + a * face.u[0] + b * face.v[0];
        const ry = face.n[1] + a * face.u[1] + b * face.v[1];
        const rz = face.n[2] + a * face.u[2] + b * face.v[2];
        const invLen = 1.0 / Math.max(1e-8, Math.hypot(rx, ry, rz));
        const nx = rx * invLen;
        const ny = ry * invLen;
        const nz = rz * invLen;

        positions[vPtr * 3] = nx * rSafe;
        positions[vPtr * 3 + 1] = ny * rSafe;
        positions[vPtr * 3 + 2] = nz * rSafe;

        normals[vPtr * 3] = nx;
        normals[vPtr * 3 + 1] = ny;
        normals[vPtr * 3 + 2] = nz;

        uvs[vPtr * 2] = ut;
        uvs[vPtr * 2 + 1] = vt;
        vPtr++;
      }
    }

    for (let iy = 0; iy < segs; iy++) {
      const rowA = faceBase + iy * cols;
      const rowB = faceBase + (iy + 1) * cols;
      for (let ix = 0; ix < segs; ix++) {
        const v00 = rowA + ix;
        const v10 = v00 + 1;
        const v01 = rowB + ix;
        const v11 = v01 + 1;

        indices[iPtr++] = v00;
        indices[iPtr++] = v10;
        indices[iPtr++] = v11;

        indices[iPtr++] = v00;
        indices[iPtr++] = v11;
        indices[iPtr++] = v01;
      }
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geom.setIndex(new THREE.BufferAttribute(indices, 1));
  geom.computeBoundingSphere();
  return geom;
}

const _LOCAL_PLUS_Z = new THREE.Vector3(0, 0, 1);

/**
 * Procedural Celestial Sky Dome, Two-Deck Volumetric Cloud Canopy, Ominous Hostile Ash/Miasma Canopy,
 * Demon-Lord Eclipse 3D Stepped Micro-Voxel Corona Ring & Isekai Mana-Aurora Hexagram Vault.
 * Sits smoothly inside `camera.far` (up to 3800m+ for 64-chunk Distant Horizons voxel vistas),
 * matches `SceneRenderer3D` Rayleigh `scene.fog.color` (`uHorizonColor`) with C2-continuous
 * optical-depth transmittance across the horizon haze band, and guarantees 100% zero-seam continuity.
 */
export class CelestialSkyAndAuroraDome3D {
  constructor(options = {}) {
    this.scene = options.scene || null;
    this._explicitWeatherId = options.weatherId
      ? resolveV18WeatherProfileId(options.weatherId)
      : null;

    this.uniforms = {
      uTime: { value: 0.0 },
      uZenithColor: { value: new THREE.Color('#245a9e') },
      uMidSkyColor: { value: new THREE.Color('#588ec2') },
      uHorizonColor: { value: new THREE.Color('#739bc2') },
      uSunDir: { value: new THREE.Vector3(0.55, 0.62, 0.52).normalize() },
      uSunGlowColor: { value: new THREE.Color('#ffd096') },
      uMieTintColor: { value: new THREE.Color('#ffe2b8') },
      uAuroraEmerald: { value: new THREE.Color('#28f09c') },
      uAuroraCyan: { value: new THREE.Color('#38e8df') },
      uAuroraViolet: { value: new THREE.Color('#9556f0') },
      uAuroraStarGold: { value: new THREE.Color('#f6cd61') },
      uDaylightFactor: { value: 0.95 },
      uTwilightStrength: { value: 0.16 },
      uAuroraStrength: { value: 0.0 },
      uStarStrength: { value: 0.0 },
      uCloudCover: { value: 0.12 },
      uLightningFlash: { value: 0.0 },
      uLightningCloudPulse: { value: 0.0 },
      uFogDensity: { value: 0.00064 },
      uRenderDistanceMeters: { value: 768.0 },
      uHorizonHazeHeight: { value: 0.185 },
      uMieGlowStrength: { value: 1.0 },
      uMieAnisotropy: { value: 0.78 },
      uHostileGloomMix: { value: 0.0 },
      uHostileCloudTint: { value: new THREE.Color('#4a1c14') },
      // V17 Extended Atmospheric Scattering, Volumetric Cloud & Polar Star-River Uniforms
      uCirrusStrength: { value: 0.36 },
      uCrepuscularStrength: { value: 0.42 },
      uMilkyWayStrength: { value: 1.0 },
      uOzoneTwilightDepth: { value: 0.28 },
      // V18 R4-06 Isekai Celestial Spectacle Uniforms
      uEclipseStrength: { value: 0.0 },
      uManaAuroraTide: { value: 0.0 },
      uHexagramRuneStrength: { value: 0.0 },
      uSakuraWarmth: { value: 0.0 },
      uSunshowerRainbowStrength: { value: 0.0 },
    };

    this._fallbackMieColor = new THREE.Color('#ffe2b8');
    this._fallbackHostileTint = new THREE.Color('#4a1c14');
    this._eclipseTintColor = new THREE.Color('#5a1428');
    this._tmpSunNorm = new THREE.Vector3(0.55, 0.62, 0.52).normalize();
    this._trueSolarDir = new THREE.Vector3(0.55, 0.62, 0.52).normalize();
    this._isLunarOverrideActive = false;
    this._activeWeatherId = this._explicitWeatherId || 'clear_radiant_breeze';
    this._lastOpticalAntiSolarState = computeOpticalAntiSolarRainbowState(this._trueSolarDir, {
      weatherId: this._activeWeatherId,
    });
    this._maxQualityTier = options.maxQualityTier
      ? normalizeShaderQualityTier(options.maxQualityTier)
      : null;
    this._hasStandardDerivatives = options.capabilities?.standardDerivatives !== false;
    this.qualityTier = options.qualityTier
      ? normalizeShaderQualityTier(options.qualityTier)
      : DEFAULT_SHADER_QUALITY_TIER;
    this.surfaceFrame = null;
    this._disposed = false;
    this._surfaceSunDirScratch = new THREE.Vector3(0.55, 0.62, 0.52).normalize();
    this._surfaceAnchorScratch = new THREE.Vector3(0, 6, 0);
    this._surfaceStateScratch = {};
    this._lastSurfaceSnap = {
      has: false,
      tier: this.qualityTier,
      hasOverrides: false,
      weatherId: null,
      cloudCover: -1,
      fogDensity: -1,
      daylightFactor: -1,
      twilightStrength: -1,
      auroraStrength: -1,
      starStrength: -1,
      rainbowArcStrength: -1,
      lightningFlash: -1,
      hostileGloomMix: -1,
      horizonHazeHeight: -1,
      subterraneanFloor: 0,
      zenithHex: -1,
      midSkyHex: -1,
      horizonHex: -1,
      sunGlowHex: -1,
      anchorX: 0,
      anchorY: 6,
      anchorZ: 0,
      camFar: -1,
    };

    this._geometry = buildCelestialSkyVaultBufferGeometry(1.0, 24);
    this._material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      side: THREE.BackSide,
      depthWrite: false,
      depthTest: true,
      fog: false,
      transparent: false,
      toneMapped: true,
      vertexShader: /* glsl */ `
        varying vec3 vSkyDir;
        void main() {
          vSkyDir = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uZenithColor;
        uniform vec3 uMidSkyColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uSunDir;
        uniform vec3 uSunGlowColor;
        uniform vec3 uMieTintColor;
        uniform vec3 uAuroraEmerald;
        uniform vec3 uAuroraCyan;
        uniform vec3 uAuroraViolet;
        uniform vec3 uAuroraStarGold;
        uniform float uDaylightFactor;
        uniform float uTwilightStrength;
        uniform float uAuroraStrength;
        uniform float uStarStrength;
        uniform float uCloudCover;
        uniform float uLightningFlash;
        uniform float uLightningCloudPulse;
        uniform float uFogDensity;
        uniform float uRenderDistanceMeters;
        uniform float uHorizonHazeHeight;
        uniform float uMieGlowStrength;
        uniform float uMieAnisotropy;
        uniform float uHostileGloomMix;
        uniform vec3 uHostileCloudTint;
        uniform float uCirrusStrength;
        uniform float uCrepuscularStrength;
        uniform float uMilkyWayStrength;
        uniform float uOzoneTwilightDepth;
        uniform float uEclipseStrength;
        uniform float uManaAuroraTide;
        uniform float uHexagramRuneStrength;
        uniform float uSakuraWarmth;
        uniform float uSunshowerRainbowStrength;

        varying vec3 vSkyDir;

        float skyHash21( vec2 p ) {
          vec3 p3 = fract( vec3( p.xyx ) * vec3( 0.1031, 0.1030, 0.0973 ) );
          p3 += dot( p3, p3.yzx + 33.33 );
          return fract( ( p3.x + p3.y ) * p3.z );
        }

        float skyNoise2( vec2 p ) {
          vec2 i = floor( p );
          vec2 f = fract( p );
          f = f * f * ( 3.0 - 2.0 * f );
          float a = skyHash21( i );
          float b = skyHash21( i + vec2( 1.0, 0.0 ) );
          float c = skyHash21( i + vec2( 0.0, 1.0 ) );
          float d = skyHash21( i + vec2( 1.0, 1.0 ) );
          return mix( mix( a, b, f.x ), mix( c, d, f.x ), f.y );
        }

        // 4-octave rotated FBM for volumetric cumulus billows & hostile storm/ash clouds
        float skyVolumetricFbm( vec2 p ) {
          float sum = 0.0;
          float amp = 0.52;
          mat2 rot = mat2( 0.80, -0.60, 0.60, 0.80 );
          for ( int i = 0; i < 4; i++ ) {
            sum += amp * skyNoise2( p );
            p = rot * p * 2.07 + vec2( 4.17, 2.83 );
            amp *= 0.50;
          }
          return clamp( sum, 0.0, 1.0 );
        }

        // Physical Cornette-Shanks / Henyey-Greenstein aerosol forward-scattering phase function
        float cornetteShanksMie( float cosTheta, float g ) {
          float gc = clamp( g, 0.05, 0.94 );
          float g2 = gc * gc;
          float mu = clamp( cosTheta, -1.0, 1.0 );
          float num = 1.5 * ( 1.0 - g2 ) * ( 1.0 + mu * mu );
          float denom = ( 2.0 + g2 ) * pow( max( 1.0 + g2 - 2.0 * gc * mu, 1e-3 ), 1.5 );
          return num / max( denom, 1e-4 );
        }

        // Signed distance to a 2D line segment for ancient Isekai hexagram star-track watermarks
        float sdSegment2D( vec2 p, vec2 a, vec2 b ) {
          vec2 pa = p - a;
          vec2 ba = b - a;
          float h = clamp( dot( pa, ba ) / max( dot( ba, ba ), 1e-5 ), 0.0, 1.0 );
          return length( pa - ba * h );
        }

        float evalAncientHexagramTrack( vec2 uv, float rotRad ) {
          float c = cos( rotRad );
          float s = sin( rotRad );
          vec2 p = mat2( c, -s, s, c ) * uv;
          float r = length( p );

          // Quantize slightly to subtle micro-voxel astrolabe stepping
          vec2 pq = floor( p * 96.0 + 0.5 ) / 96.0;
          float ringOuter = abs( r - 0.82 );
          float ringInner = abs( r - 0.42 );

          float dHex = 10.0;
          for ( int tri = 0; tri < 2; tri++ ) {
            float off = float( tri ) * 1.04719755;
            vec2 v0 = vec2( cos( off ), sin( off ) ) * 0.80;
            vec2 v1 = vec2( cos( off + 2.0943951 ), sin( off + 2.0943951 ) ) * 0.80;
            vec2 v2 = vec2( cos( off + 4.1887902 ), sin( off + 4.1887902 ) ) * 0.80;
            dHex = min( dHex, sdSegment2D( pq, v0, v1 ) );
            dHex = min( dHex, sdSegment2D( pq, v1, v2 ) );
            dHex = min( dHex, sdSegment2D( pq, v2, v0 ) );
          }

          float trackLine = smoothstep( 0.022, 0.004, min( dHex, min( ringOuter, ringInner ) ) );
          float spokeAngle = atan( p.y, p.x );
          float tickMarks = smoothstep( 0.92, 0.995, cos( spokeAngle * 12.0 ) ) * smoothstep( 0.06, 0.01, abs( r - 0.82 ) );
          return clamp( trackLine + tickMarks * 0.65, 0.0, 1.0 );
        }

        void main() {
          vec3 dir = normalize( vSkyDir );
          float elev = clamp( dir.y, -0.25, 1.0 );
          float upperH = max( elev, 0.0 );
          float eclipseMix = clamp( uEclipseStrength, 0.0, 1.0 );
          float manaTide = clamp( uManaAuroraTide, 0.0, 1.25 );
          float gloomMix = clamp( max( uHostileGloomMix, eclipseMix * 0.82 ), 0.0, 1.0 );

          // 1. Multi-Wavelength Rayleigh Optical-Depth Gradient + Demon-Lord Eclipse & Mana-Tide Vault Shift
          //    C2-continuous transmittance dissolves upper sky into exact uHorizonColor (scene.fog.color)
          float hazeHeight = clamp( uHorizonHazeHeight, 0.11, 0.36 );
          float zenithCurve = pow( smoothstep( 0.09, 0.93, upperH ), 0.84 );

          vec3 baseZenith = mix( uZenithColor, vec3( 0.125, 0.032, 0.082 ), eclipseMix * 0.86 );
          vec3 baseMidSky = mix( uMidSkyColor, vec3( 0.310, 0.086, 0.156 ), eclipseMix * 0.82 );
          if ( manaTide > 0.02 ) {
            baseZenith = mix( baseZenith, vec3( 0.052, 0.175, 0.310 ), clamp( manaTide * 0.42, 0.0, 0.45 ) );
            baseMidSky = mix( baseMidSky, vec3( 0.105, 0.350, 0.465 ), clamp( manaTide * 0.36, 0.0, 0.40 ) );
          }

          vec3 rayleighMid = mix( baseMidSky, baseZenith, smoothstep( 0.0, 0.55, zenithCurve ) );
          vec3 upperSky = mix( rayleighMid, baseZenith, zenithCurve );

          float effectiveTwilight = uTwilightStrength * ( 1.0 - gloomMix * 0.78 );
          if ( effectiveTwilight > 0.01 && uOzoneTwilightDepth > 0.01 ) {
            vec3 chappuisIndigo = baseZenith * vec3( 0.72, 0.80, 1.16 );
            float ozoneMask = smoothstep( 0.24, 0.88, upperH ) * clamp( effectiveTwilight * uOzoneTwilightDepth, 0.0, 0.48 );
            upperSky = mix( upperSky, chappuisIndigo, ozoneMask );
          }

          float horizonClearance = 1.0 - exp( -pow( upperH / hazeHeight, 1.32 ) );
          vec3 skyCol = mix( uHorizonColor, upperSky, horizonClearance );

          vec3 sunN = normalize( uSunDir );
          float sunDot = dot( dir, sunN );
          vec2 horizDir = normalize( dir.xz + vec2( 1e-5 ) );
          vec2 horizSun = normalize( sunN.xz + vec2( 1e-5 ) );
          float azimAlign = clamp( dot( horizDir, horizSun ) * 0.5 + 0.5, 0.0, 1.0 );

          // Anti-solar Belt of Venus (rose-lilac upper arch) & cool Earth-shadow band opposite low sun
          if ( effectiveTwilight > 0.01 ) {
            float antiSolar = pow( 1.0 - azimAlign, 1.45 );
            float earthShadowMask = horizonClearance * exp( -upperH * 4.2 ) * antiSolar * effectiveTwilight;
            float venusBeltMask = horizonClearance * exp( -pow( ( upperH - 0.16 ) / 0.11, 2.0 ) ) * antiSolar * effectiveTwilight;
            vec3 earthShadowTint = mix( uHorizonColor * vec3( 0.82, 0.86, 1.06 ), baseZenith * 1.18, 0.40 );
            vec3 venusRoseTint = mix( uHorizonColor * 1.05, vec3( 0.66, 0.46, 0.64 ), 0.42 );
            skyCol = mix( skyCol, earthShadowTint, clamp( earthShadowMask * 0.36, 0.0, 0.34 ) );
            skyCol = mix( skyCol, venusRoseTint, clamp( venusBeltMask * 0.24 * ( 1.0 - uCloudCover * 0.6 ), 0.0, 0.24 ) );
          }

          // 2. Dual-Lobe Cornette-Shanks Mie Scattering Aureole, Sakura Warmth & Crepuscular Light Rays
          float cloudAtten = ( 1.0 - uCloudCover * 0.70 ) * ( 1.0 - gloomMix * 0.56 );
          float mieStrength = clamp( uMieGlowStrength, 0.0, 2.2 ) * cloudAtten;
          float horizonAnchor = smoothstep( 0.0, max( 0.052, hazeHeight * 0.40 ), upperH );

          float csWide = cornetteShanksMie( sunDot, clamp( uMieAnisotropy * 0.80, 0.32, 0.80 ) );
          float csTight = cornetteShanksMie( sunDot, clamp( uMieAnisotropy, 0.56, 0.91 ) );
          float mieAureole = clamp( csWide * 0.042 + csTight * 0.017, 0.0, 0.70 );

          float solarHazeBelt = exp( -upperH / max( 0.14, hazeHeight * 1.28 ) )
            * pow( azimAlign, mix( 2.45, 1.50, clamp( effectiveTwilight, 0.0, 1.0 ) ) );

          float dayOrTwilight = clamp( uDaylightFactor * 0.85 + effectiveTwilight * 0.65, 0.0, 1.0 );
          vec3 lunarSilverMie = mix( uHorizonColor * 1.26 + vec3( 0.04, 0.07, 0.12 ), vec3( 0.64, 0.80, 1.0 ), 0.48 );
          vec3 sakuraTintedMie = mix( uMieTintColor, vec3( 1.0, 0.85, 0.90 ), clamp( uSakuraWarmth * 0.52, 0.0, 0.55 ) );
          vec3 solarAlignedMie = mix( uHorizonColor * 1.14, sakuraTintedMie, mix( 0.48, 0.78, clamp( effectiveTwilight * 0.85 + 0.25, 0.0, 1.0 ) ) );
          vec3 activeMieColor = mix( lunarSilverMie, solarAlignedMie, dayOrTwilight );
          activeMieColor = mix( activeMieColor, mix( uHorizonColor * 1.06, uHostileCloudTint * 1.16, 0.58 ), gloomMix * 0.62 );
          activeMieColor = mix( activeMieColor, vec3( 0.82, 0.22, 0.28 ), eclipseMix * 0.72 );

          // Subtle crepuscular sunbeam shafts fanning from solar position (boosted in Sunshower Rainbow Mist)
          float lowSunGate = max(
            smoothstep( -0.02, 0.10, sunN.y ) * ( 1.0 - smoothstep( 0.42, 0.76, sunN.y ) ),
            clamp( uSunshowerRainbowStrength, 0.0, 1.0 ) * 0.72 * smoothstep( 0.05, 0.25, sunN.y )
          );
          float rayAngle = atan( dir.y - sunN.y, dot( dir.xz - sunN.xz, vec2( -horizSun.y, horizSun.x ) ) );
          float rayPattern = skyNoise2( vec2( rayAngle * 5.8 + uTime * 0.025, sunDot * 2.2 ) ) * 0.65
            + skyNoise2( vec2( rayAngle * 13.4 - uTime * 0.018, sunDot * 3.5 ) ) * 0.35;
          float crepuscularFan = pow( clamp( sunDot, 0.0, 1.0 ), 3.2 )
            * smoothstep( 0.42, 0.82, rayPattern )
            * lowSunGate
            * clamp( uCrepuscularStrength + uSunshowerRainbowStrength * 0.35, 0.0, 1.35 )
            * ( 0.35 + 0.65 * clamp( uCloudCover * 1.8 + effectiveTwilight * 0.8, 0.0, 1.0 ) )
            * ( 1.0 - gloomMix * 0.82 );

          float mieScatterWeight = clamp(
            ( mieAureole * ( 0.46 + 0.44 * uDaylightFactor )
              + solarHazeBelt * ( 0.14 + 0.28 * effectiveTwilight + 0.10 * uSakuraWarmth )
              + crepuscularFan * 0.16 )
            * mieStrength * horizonAnchor,
            0.0,
            0.66
          );
          skyCol = mix( skyCol, activeMieColor, mieScatterWeight );

          // Sunshower Physical Anti-Solar (-sunN) Continuous Double-Rainbow Atmospheric Mist Veil
          if ( uSunshowerRainbowStrength > 0.008 && elev > 0.004 && sunN.y > 0.0 && sunN.y < 0.6692 ) {
            vec3 antiSunN = -sunN;
            float antiSunCos = dot( dir, antiSunN );
            // Primary 42 deg optical cone (cos 42 deg = 0.74314; outer Red -> inner Violet)
            float primaryBand = clamp( ( antiSunCos - 0.724 ) / 0.038, 0.0, 1.0 );
            float primaryMask = smoothstep( 0.0, 0.22, primaryBand ) * ( 1.0 - smoothstep( 0.78, 1.0, primaryBand ) );
            vec3 rainbowRgb = 0.55 + 0.45 * cos( 6.28318 * ( vec3( 0.0, 0.33, 0.67 ) + primaryBand * 0.82 ) );
            // Secondary 51 deg optical cone (cos 51 deg = 0.62932; reversed inner Red -> outer Violet at 0.42x weight)
            float secondaryBand = clamp( ( antiSunCos - 0.608 ) / 0.043, 0.0, 1.0 );
            float secondaryMask = smoothstep( 0.0, 0.24, secondaryBand ) * ( 1.0 - smoothstep( 0.76, 1.0, secondaryBand ) );
            vec3 rainbowRgb2 = 0.55 + 0.45 * cos( 6.28318 * ( vec3( 0.0, 0.33, 0.67 ) + ( 1.0 - secondaryBand ) * 0.82 ) );
            // C2 Quintic Horizon Valley-Mist Foot Feathering
            float footNorm = clamp( ( elev - 0.004 ) / max( 0.15, hazeHeight * 0.92 ), 0.0, 1.0 );
            float quinticValleyFoot = footNorm * footNorm * footNorm * ( footNorm * ( footNorm * 6.0 - 15.0 ) + 10.0 );
            float bowGate = quinticValleyFoot * horizonClearance * clamp( uSunshowerRainbowStrength, 0.0, 1.0 );
            skyCol += ( rainbowRgb * primaryMask * 0.16 + rainbowRgb2 * secondaryMask * ( 0.16 * 0.42 ) ) * bowGate;
          }

          // Dawn Warm-Gold & Dusk Molten-Amber -> Rose-Violet Afterglow Belt
          if ( effectiveTwilight > 0.005 ) {
            float glowBand = exp( -abs( upperH - 0.112 ) * 5.3 ) * pow( azimAlign, 1.56 ) * horizonAnchor;
            float wideRose = exp( -upperH * 2.85 ) * ( 0.28 + 0.72 * pow( azimAlign, 1.15 ) ) * horizonAnchor;
            vec3 moltenGold = mix( uHorizonColor * 1.12, uSunGlowColor * vec3( 1.15, 0.85, 0.54 ), 0.80 );
            vec3 twilightRose = mix( uHorizonColor, vec3( 0.58, 0.28, 0.49 ), 0.62 );
            skyCol = mix(
              skyCol,
              twilightRose,
              clamp( wideRose * effectiveTwilight * 0.26 * ( 1.0 - uCloudCover * 0.55 ), 0.0, 0.34 )
            );
            skyCol += moltenGold * ( glowBand * effectiveTwilight * 0.45 * ( 1.0 - uCloudCover * 0.64 ) );
          }

          // 2B. Solar / Lunar Disc + Demon-Lord Eclipse Obsidian Occultation & Quantized Micro-Voxel Crimson-Gold Corona Ring
          float sunVis = mix(
            smoothstep( -0.015, 0.085, elev ),
            smoothstep( 0.015, 0.115, elev ),
            gloomMix
          );
          if ( eclipseMix < 0.98 ) {
            float normalWeight = 1.0 - eclipseMix;
            float glareSuppression = mix( 1.0, 0.16, gloomMix );
            float corona = pow( clamp( sunDot, 0.0, 1.0 ), mix( 30.0, 16.0, gloomMix ) )
              * ( 1.0 - uCloudCover * 0.82 ) * glareSuppression;
            float innerAureole = pow( clamp( sunDot, 0.0, 1.0 ), 180.0 )
              * ( 1.0 - uCloudCover * 0.86 ) * glareSuppression;
            // Solid quantized micro-voxel solar disc core (zero hollow ring!)
            float solidVoxelSunCore = 0.0;
            if ( sunDot > 0.96 ) {
              vec3 sUpRef = abs( sunN.y ) > 0.92 ? vec3( 1.0, 0.0, 0.0 ) : vec3( 0.0, 1.0, 0.0 );
              vec3 sRight = normalize( cross( sUpRef, sunN ) );
              vec3 sUp = cross( sunN, sRight );
              vec2 sUv = vec2( dot( dir, sRight ), dot( dir, sUp ) );
              vec2 sVox = floor( sUv / 0.0042 + 0.5 ) * 0.0042;
              float sRad = length( sVox );
              solidVoxelSunCore = ( 1.0 - smoothstep( 0.028, 0.038, sRad ) )
                * ( 1.0 - uCloudCover * 0.88 ) * mix( 1.0, 0.24, gloomMix );
            }
            float coreDisc = max(
              solidVoxelSunCore,
              smoothstep( 0.9962, 0.9990, sunDot ) * ( 1.0 - uCloudCover * 0.88 ) * mix( 1.0, 0.22, gloomMix )
            );
            vec3 celestialGlow = mix(
              vec3( 0.76, 0.88, 1.0 ),
              mix( uSunGlowColor, vec3( 1.0, 0.98, 0.90 ), 0.45 ),
              clamp( uDaylightFactor * 1.35, 0.0, 1.0 )
            );
            celestialGlow = mix( celestialGlow, uSunGlowColor * 0.84, gloomMix * 0.75 );
            skyCol += celestialGlow * ( corona * 0.24 + innerAureole * 0.34 + coreDisc * 0.82 ) * sunVis * normalWeight;
          }

          if ( eclipseMix > 0.015 && sunDot > 0.92 ) {
            // Build local tangent plane around uSunDir with pixel-stepped micro-voxel quantization
            vec3 sunUpRef = abs( sunN.y ) > 0.92 ? vec3( 1.0, 0.0, 0.0 ) : vec3( 0.0, 1.0, 0.0 );
            vec3 sunRight = normalize( cross( sunUpRef, sunN ) );
            vec3 sunUp = cross( sunN, sunRight );
            vec2 localSunUv = vec2( dot( dir, sunRight ), dot( dir, sunUp ) );
            // Stepped micro-voxel grid quantization (~0.0045 rad voxel cells)
            vec2 voxelSunUv = floor( localSunUv / 0.0045 + 0.5 ) * 0.0045;
            float radVoxel = length( voxelSunUv );
            float angVoxel = atan( voxelSunUv.y, voxelSunUv.x );

            // Stepped dark-gold inner corona ring & crimson solar prominence flare blocks
            float sectorStep = floor( ( angVoxel + 3.14159265 ) / ( 6.2831853 / 24.0 ) );
            float flarePulse = 0.78 + 0.22 * sin( sectorStep * 3.0 + uTime * 2.1 );
            float goldRingBand = smoothstep( 0.044, 0.052, radVoxel ) * ( 1.0 - smoothstep( 0.068, 0.082, radVoxel ) );
            float crimsonHalo = exp( -max( radVoxel - 0.052, 0.0 ) * 26.0 ) * flarePulse;
            float obsidianMoonCore = 1.0 - smoothstep( 0.045, 0.051, radVoxel );

            vec3 eclipseCoronaCol = vec3( 0.98, 0.72, 0.24 ) * ( goldRingBand * 1.35 )
              + vec3( 0.90, 0.16, 0.24 ) * ( crimsonHalo * 0.82 );
            skyCol += eclipseCoronaCol * eclipseMix * sunVis;
            skyCol = mix( skyCol, vec3( 0.032, 0.008, 0.022 ), obsidianMoonCore * eclipseMix * sunVis * 0.96 );
          }

          // 3. Polar Cold-Night Multi-Magnitude Starfield, Milky Way Band & Ancient Isekai Hexagram Star-Track Watermarks
          float effectiveStarStrength = max(
            uStarStrength * ( 1.0 - gloomMix * 0.86 ),
            manaTide * 0.48 + eclipseMix * 0.28
          );
          if ( effectiveStarStrength > 0.01 && elev > 0.035 ) {
            float starHorizonFade = smoothstep( 0.045, 0.26, elev ) * horizonClearance * ( 1.0 - uCloudCover * 0.78 );
            vec2 sphereProj = dir.xz / ( dir.y + 0.38 );

            // Tier A: Bright primary Planck-colored navigation stars
            vec2 starUvA = sphereProj * 44.0;
            vec2 cellA = floor( starUvA );
            vec2 fracA = fract( starUvA ) - 0.5;
            float hashA = skyHash21( cellA );
            if ( hashA > 0.865 ) {
              vec2 jitA = ( vec2( fract( hashA * 17.3 ), fract( hashA * 43.7 ) ) - 0.5 ) * 0.56;
              float distA = length( fracA - jitA );
              float twinkleA = 0.70 + 0.30 * sin( uTime * ( 1.5 + fract( hashA * 9.1 ) * 2.6 ) + hashA * 62.8 );
              float ptA = smoothstep( 0.13, 0.016, distA ) * twinkleA;
              vec3 tintA = mix(
                vec3( 0.72, 0.86, 1.0 ),
                mix( vec3( 1.0, 0.96, 0.88 ), vec3( 1.0, 0.80, 0.62 ), fract( hashA * 53.1 ) ),
                fract( hashA * 31.7 )
              );
              skyCol += tintA * ( ptA * effectiveStarStrength * starHorizonFade * 0.86 );
            }

            // Tier B: Dense faint galactic star-dust & Milky Way luminous band with dark dust-lane rift
            float galCoord = dir.x * 0.62 + dir.z * 0.44 - ( dir.y - 0.42 ) * 0.22;
            float galacticSpine = exp( -pow( galCoord * 2.55, 2.0 ) );
            vec2 starUvB = sphereProj * 96.0 + vec2( 13.7, 29.1 );
            float hashB = skyHash21( floor( starUvB ) );
            if ( hashB > mix( 0.955, 0.835, galacticSpine ) ) {
              vec2 jitB = ( vec2( fract( hashB * 23.1 ), fract( hashB * 61.9 ) ) - 0.5 ) * 0.52;
              float distB = length( fract( starUvB ) - 0.5 - jitB );
              float ptB = smoothstep( 0.15, 0.025, distB ) * ( 0.45 + 0.55 * galacticSpine );
              skyCol += vec3( 0.76, 0.86, 1.0 ) * ( ptB * effectiveStarStrength * starHorizonFade * 0.38 );
            }

            float mwStr = clamp( uMilkyWayStrength, 0.0, 1.6 );
            float nebulaCloud = skyVolumetricFbm( sphereProj * 2.6 + vec2( 3.1, 8.7 ) );
            float darkRift = smoothstep( 0.32, 0.68, skyNoise2( sphereProj * 4.8 + vec2( 7.4, 1.9 ) ) )
              * exp( -pow( galCoord * 7.2, 2.0 ) );
            float mwLuminance = galacticSpine * nebulaCloud * ( 1.0 - darkRift * 0.68 ) * mwStr;
            vec3 mwColor = mix( vec3( 0.052, 0.092, 0.185 ), vec3( 0.115, 0.110, 0.195 ), nebulaCloud );
            skyCol += mwColor * ( mwLuminance * effectiveStarStrength * starHorizonFade * 0.72 );
          }

          // 3B. Ancient Isekai Celestial Hexagram Star-Track Watermarks (高天原古代异界六芒星轨暗纹)
          float runeStrength = clamp( max( uHexagramRuneStrength, manaTide * 0.92 ), 0.0, 1.25 );
          if ( runeStrength > 0.02 && elev > 0.16 ) {
            vec2 vaultUv = dir.xz / ( dir.y + 0.52 ) * 1.28;
            float outerHex = evalAncientHexagramTrack( vaultUv, uTime * 0.018 );
            float innerHex = evalAncientHexagramTrack( vaultUv * 1.85, -uTime * 0.026 );
            float vaultMask = smoothstep( 0.18, 0.48, elev ) * horizonClearance * ( 1.0 - uCloudCover * 0.65 );
            vec3 runeTint = mix(
              mix( uAuroraCyan, uAuroraStarGold, 0.52 ),
              vec3( 0.92, 0.32, 0.38 ),
              eclipseMix * 0.80
            );
            float runePulse = 0.72 + 0.28 * sin( uTime * 1.15 + length( vaultUv ) * 3.0 );
            skyCol += runeTint * ( ( outerHex * 0.68 + innerHex * 0.44 ) * vaultMask * runeStrength * runePulse * 0.24 );
          }

          // 4. Polar & Isekai All-Weather Multi-Curtain Tri-Color Aurora Veil (苍青 / 翡翠 / 星金三色流波极光带)
          float effectiveAurora = max(
            uAuroraStrength * ( 1.0 - gloomMix * 0.84 ),
            manaTide * 0.96 * ( 1.0 - eclipseMix * 0.75 )
          );
          if ( effectiveAurora > 0.01 && elev > 0.03 ) {
            float auroraElevMask = smoothstep( 0.045, 0.21, elev )
              * horizonClearance
              * ( 1.0 - smoothstep( 0.64, 0.94, elev ) );
            vec2 aProj = dir.xz / ( dir.y + 0.29 );

            float driftA = uTime * ( 0.072 + manaTide * 0.028 );
            float warpA = skyNoise2( aProj * 1.12 + vec2( driftA, -driftA * 0.58 ) ) - 0.5;
            float waveA = sin( aProj.x * 2.32 + aProj.y * 1.12 + warpA * 3.5 + uTime * 0.21 );
            float curtainA = exp( -abs( waveA ) * 4.1 );

            float warpB = skyNoise2( aProj * 1.78 + vec2( -driftA * 0.82, driftA * 0.88 ) + vec2( 11.4, 5.2 ) ) - 0.5;
            float waveB = sin( aProj.x * 1.62 - aProj.y * 1.98 + warpB * 3.2 - uTime * 0.16 + 1.4 );
            float curtainB = exp( -abs( waveB ) * 4.6 );

            // Third Star-Gold Isekai Mana Ribbon weaving across high vault during Mana Spore Tide
            float waveC = sin( aProj.x * 1.18 + aProj.y * 2.24 - warpA * 2.8 + uTime * 0.27 + 2.6 );
            float curtainC = exp( -abs( waveC ) * 4.8 ) * clamp( manaTide, 0.15, 1.0 );

            float pillarFine = 0.56 + 0.44 * skyNoise2( vec2( aProj.x * 14.5 + aProj.y * 8.2 + uTime * 0.24, elev * 2.4 ) );
            float lowerHemBoost = 1.0 + 0.36 * exp( -pow( ( elev - 0.15 ) / 0.06, 2.0 ) );
            float curtainIntensity = ( curtainA * 0.76 + curtainB * 0.58 + curtainC * 0.52 ) * pillarFine * lowerHemBoost * auroraElevMask;

            float altSpectrum = clamp( ( elev - 0.095 ) / 0.46 + warpA * 0.20, 0.0, 1.0 );
            vec3 lowToMid = mix( uAuroraEmerald, uAuroraCyan, smoothstep( 0.0, 0.46, altSpectrum ) );
            vec3 classicTop = mix( lowToMid, uAuroraViolet, smoothstep( 0.38, 0.92, altSpectrum ) );
            vec3 starGoldCrest = mix( lowToMid, uAuroraStarGold, smoothstep( 0.30, 0.86, altSpectrum ) );
            vec3 auroraHue = mix( classicTop, starGoldCrest, clamp( manaTide * 0.88, 0.0, 0.92 ) );

            float cloudVeil = 1.0 - uCloudCover * 0.64;
            skyCol += auroraHue * ( curtainIntensity * effectiveAurora * cloudVeil * ( 0.64 + manaTide * 0.24 ) );
          }

          // 5A. Upper Deck: High-Altitude Wind-Sheared Ice-Cirrus Wisps (catches dawn/dusk gold & sakura rose)
          float effCirrus = clamp( uCirrusStrength * ( 0.55 + uCloudCover * 0.85 ), 0.0, 1.0 ) * ( 1.0 - gloomMix * 0.78 );
          if ( effCirrus > 0.02 && elev > 0.03 ) {
            vec2 cirrusProj = dir.xz / ( dir.y + 0.34 );
            vec2 cirrusUv = vec2( cirrusProj.x * 1.65 + cirrusProj.y * 0.45 + uTime * 0.0055, cirrusProj.y * 4.6 - cirrusProj.x * 0.85 );
            float cWarp = skyNoise2( cirrusProj * 1.1 + vec2( uTime * 0.004, 0.0 ) ) - 0.5;
            float cStreak = skyNoise2( cirrusUv + vec2( cWarp * 1.8, cWarp * 0.7 ) ) * 0.65
              + skyNoise2( cirrusUv * 2.35 + vec2( 4.1, 1.7 ) ) * 0.35;
            float cirrusMask = smoothstep( 0.58, 0.88, cStreak )
              * smoothstep( 0.04, 0.28, elev )
              * horizonClearance
              * effCirrus;
            vec3 cirrusDayCol = mix( baseMidSky * 1.24 + vec3( 0.10 ), activeMieColor * 1.10, 0.42 + 0.38 * clamp( sunDot * 0.5 + 0.5, 0.0, 1.0 ) );
            vec3 cirrusTwilCol = mix( uSunGlowColor * vec3( 1.12, 0.86, 0.66 ), vec3( 0.82, 0.52, 0.64 ), 1.0 - azimAlign );
            vec3 cirrusCol = mix( cirrusDayCol, cirrusTwilCol, clamp( effectiveTwilight * 0.82, 0.0, 0.88 ) );
            skyCol = mix( skyCol, cirrusCol, clamp( cirrusMask * 0.42, 0.0, 0.46 ) );
          }

          // 5B. Lower Deck: Volumetric Billowing Stratocumulus Band + Internal Cold-White Lightning Translucency Pulse
          float boltPulse = max( uLightningCloudPulse, uLightningFlash );
          if ( uCloudCover > 0.025 && elev > 0.015 ) {
            vec2 cloudProj = dir.xz / ( dir.y + 0.25 );
            vec2 cloudUv = cloudProj * 1.28 + vec2( uTime * 0.011, uTime * 0.0055 );
            float cFbm = skyVolumetricFbm( cloudUv );
            float cFine = skyNoise2( cloudUv * 3.4 + vec2( 5.7, 2.3 ) );
            float cloudDensityRaw = cFbm * 0.74 + cFine * 0.26;
            float coverageFloor = 0.60 - uCloudCover * 0.44;
            float cloudShape = smoothstep( coverageFloor, coverageFloor + 0.32, cloudDensityRaw );

            // Directional solar gradient sample across the cloud field for 3D volumetric self-shadowing
            vec2 sunStepUv = horizSun * 0.14;
            float densityTowardSun = skyVolumetricFbm( cloudUv + sunStepUv ) * 0.74
              + skyNoise2( ( cloudUv + sunStepUv ) * 3.4 + vec2( 5.7, 2.3 ) ) * 0.26;
            float cloudThickness = clamp( ( cloudDensityRaw - coverageFloor ) / 0.34, 0.0, 1.0 );
            float sunLitEdge = clamp( 0.56 + ( cloudDensityRaw - densityTowardSun ) * 2.4, 0.12, 1.0 );
            // Beer-Powder scattering rim on thinner cloud margins facing the sun
            float powderRim = ( 1.0 - exp( -cloudThickness * 3.2 ) ) * exp( -cloudThickness * 0.95 ) * 2.1;

            float forwardSilver = pow( clamp( sunDot, 0.0, 1.0 ), 5.0 ) * ( 0.45 + 0.55 * powderRim ) * ( 1.0 - gloomMix * 0.75 );
            vec3 shadowBellyCol = mix( baseMidSky * 0.72, uHorizonColor * 0.84, 0.52 );
            shadowBellyCol = mix( shadowBellyCol, mix( baseZenith * 0.75, uHostileCloudTint * 0.85, 0.48 ), gloomMix * 0.68 );

            vec3 litCrownCol = mix( uHorizonColor * 1.16 + vec3( 0.08 ), activeMieColor * 1.12, 0.55 );
            if ( effectiveTwilight > 0.02 ) {
              vec3 sunsetBelly = mix( uSunGlowColor * vec3( 1.08, 0.74, 0.48 ), vec3( 0.54, 0.30, 0.46 ), 1.0 - azimAlign );
              litCrownCol = mix( litCrownCol, sunsetBelly * 1.18, clamp( effectiveTwilight * 0.78, 0.0, 0.86 ) );
            }

            vec3 volumetricCloudCol = mix( shadowBellyCol, litCrownCol, clamp( sunLitEdge * ( 1.0 - cloudThickness * 0.32 ), 0.0, 1.0 ) );
            volumetricCloudCol += activeMieColor * ( forwardSilver * 0.26 * ( 0.35 + 0.65 * uDaylightFactor ) );

            // Thunder-Tempest Internal Cold-White Cloud-Belly Translucency Pulse (雷暴云层内部冷白透光脉冲)
            if ( boltPulse > 0.005 ) {
              float internalVein = ( 1.0 - cloudThickness * 0.58 ) * ( 0.42 + 0.58 * clamp( powderRim, 0.0, 1.2 ) );
              float cellFlashFocus = 0.55 + 0.45 * skyNoise2( cloudProj * 0.85 + vec2( floor( uTime * 9.0 ) * 1.7, 3.1 ) );
              volumetricCloudCol += vec3( 0.82, 0.92, 1.0 ) * ( boltPulse * internalVein * cellFlashFocus * 1.18 );
            }

            float cloudMask = cloudShape * smoothstep( 0.02, 0.23, elev ) * horizonClearance * clamp( uCloudCover * 1.12, 0.0, 1.0 );
            skyCol = mix( skyCol, volumetricCloudCol, clamp( cloudMask * 0.68, 0.0, 0.78 ) );
          }

          // 5C. Procedural Ominous Hostile Storm / Demon-Lord Eclipse Crimson Miasma Roiling FBM Canopy
          //     Smoothly fades to 0.0 at elev <= 0.018 via horizonClearance so uHorizonColor stays 100% locked!
          if ( gloomMix > 0.004 && elev > 0.016 ) {
            vec2 domeProj = dir.xz / ( dir.y + 0.24 ) * 1.16;
            vec2 windPrimary = vec2( uTime * 0.022, -uTime * 0.014 );
            vec2 windSecondary = vec2( -uTime * 0.015, uTime * 0.019 );

            float warpField = skyVolumetricFbm( domeProj * 0.85 + windPrimary );
            float billowField = skyVolumetricFbm( domeProj * 1.72 + vec2( warpField * 1.35, -warpField * 1.10 ) + windSecondary );
            float ridgeCrevase = 1.0 - abs( billowField * 2.0 - 1.0 );

            float ominousDensity = smoothstep( 0.20, 0.84, warpField * 0.56 + billowField * 0.44 );
            float elevationVeil = smoothstep( 0.018, 0.24, elev ) * horizonClearance;
            float gloomCanopyMask = clamp( ominousDensity * elevationVeil * gloomMix, 0.0, 0.92 );

            vec3 eclipseCopperTint = mix( uHostileCloudTint, vec3( 0.58, 0.13, 0.22 ), eclipseMix * 0.78 );
            vec3 darkAshBelly = mix( baseZenith * 0.68, baseMidSky * 0.64, 0.36 );
            vec3 underlitCrevase = mix( uHorizonColor * 0.96, eclipseCopperTint * 1.26, 0.68 );
            float crevaseGlow = pow( clamp( ridgeCrevase, 0.0, 1.0 ), 2.2 ) * ( 0.42 + 0.58 * ( 1.0 - upperH ) );
            float veiledSunRim = pow( clamp( sunDot * 0.5 + 0.5, 0.0, 1.0 ), 3.2 ) * ( 0.24 + eclipseMix * 0.22 );

            vec3 ominousCloudCol = mix( darkAshBelly, underlitCrevase, clamp( crevaseGlow * 0.74 + veiledSunRim, 0.0, 0.86 ) );
            if ( boltPulse > 0.005 ) {
              float stormVein = pow( clamp( ridgeCrevase, 0.0, 1.0 ), 1.65 );
              ominousCloudCol += vec3( 0.80, 0.90, 1.0 ) * ( boltPulse * stormVein * ( 1.0 - eclipseMix * 0.45 ) * 1.05 );
            }
            skyCol = mix( skyCol, ominousCloudCol, gloomCanopyMask * 0.84 );
          }

          if ( boltPulse > 0.005 ) {
            vec3 boltSheetTint = mix( vec3( 0.34, 0.46, 0.68 ), uHostileCloudTint * 0.95 + vec3( 0.20, 0.24, 0.30 ), gloomMix * 0.45 );
            skyCol += boltSheetTint * ( boltPulse * smoothstep( 0.02, 0.56, upperH ) );
          }

          // 6. Lower-Hemisphere & Horizon Continuity Lock + Sub-LSB Triangular Anti-Banding Dither
          //    Guarantees exact uHorizonColor at elev <= 0.0 (100% zero-color-difference seamless fusion
          //    with 64-chunk scene.fog.color terrain) and zero 8-bit quantization banding.
          float lowerLock = smoothstep( -0.04, 0.012, elev );
          skyCol = mix( uHorizonColor, skyCol, lowerLock );

          float ditherA = skyHash21( gl_FragCoord.xy + fract( uTime * 0.13 ) * 17.0 );
          float ditherB = skyHash21( gl_FragCoord.yx + vec2( 31.7, 11.3 ) );
          skyCol = max( vec3( 0.0 ), skyCol + vec3( ( ditherA + ditherB - 1.0 ) * ( 0.70 / 255.0 ) ) );

          gl_FragColor = vec4( skyCol, 1.0 );
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });

    this.mesh = new THREE.Mesh(this._geometry, this._material);
    this.mesh.name = 'atmosphere_celestial_sky_aurora_dome';
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = false;
    this.mesh.receiveShadow = false;
    this.mesh.renderOrder = -1000;
    this.mesh.raycast = () => {};
    this.mesh.scale.setScalar(2440.0);

    // Build 3D Stepped Micro-Voxel Demon-Lord Eclipse Corona Ring Assembly (0 smooth sphere/ring primitives!)
    this._initMicroVoxelEclipseCoronaAssembly();

    if (this.scene) {
      this.scene.add(this.mesh);
    }
  }

  _initMicroVoxelEclipseCoronaAssembly() {
    // 1. Solid Golden-White Daytime Stepped Micro-Voxel Sun Core + Soft Stepped Solar Corona (0 hollow ring!)
    this._solarCoreGeo = buildMicroVoxelSolidSolarCoreDiscGeometry();
    this._solarInnerHaloGeo = buildMicroVoxelSteppedSolarCoronaDiscGeometry(5, 0.185, 0.96, false);
    this._solarOuterCoronaGeo = buildMicroVoxelSteppedSolarCoronaDiscGeometry(6, 0.215, 1.32, true);

    this._solarHotNucleusMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.98,
      depthWrite: false,
      depthTest: true,
      fog: false,
      toneMapped: false,
    });
    this._solarCoreMat = new THREE.MeshBasicMaterial({
      color: 0xfff7dc,
      transparent: true,
      opacity: 0.96,
      depthWrite: false,
      depthTest: true,
      fog: false,
      toneMapped: false,
    });
    this._solarInnerHaloMat = new THREE.MeshBasicMaterial({
      color: 0xffe094,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      depthTest: true,
      blending: THREE.AdditiveBlending,
      fog: false,
      toneMapped: false,
    });
    this._solarOuterCoronaMat = new THREE.MeshBasicMaterial({
      color: 0xffbe62,
      transparent: true,
      opacity: 0.17,
      depthWrite: false,
      depthTest: true,
      blending: THREE.AdditiveBlending,
      fog: false,
      toneMapped: false,
    });

    this.solarDiscGroup = new THREE.Group();
    this.solarDiscGroup.name = 'celestial_micro_voxel_solid_solar_disc';
    this.solarDiscGroup.visible = true;

    this._solarOuterCoronaMesh = new THREE.Mesh(this._solarOuterCoronaGeo, this._solarOuterCoronaMat);
    this._solarInnerHaloMesh = new THREE.Mesh(this._solarInnerHaloGeo, this._solarInnerHaloMat);
    this._solarSolidCoreMesh = new THREE.Mesh(this._solarCoreGeo, this._solarCoreMat);
    this._solarHotNucleusMesh = new THREE.Mesh(this._solarCoreGeo, this._solarHotNucleusMat);
    this._solarHotNucleusMesh.scale.setScalar(0.60);

    for (const sPart of [
      this._solarOuterCoronaMesh,
      this._solarInnerHaloMesh,
      this._solarSolidCoreMesh,
      this._solarHotNucleusMesh,
    ]) {
      sPart.frustumCulled = false;
      sPart.castShadow = false;
      sPart.receiveShadow = false;
      sPart.renderOrder = -999;
      sPart.raycast = () => {};
    }

    this._solarOuterCoronaMesh.position.z = -0.026;
    this._solarInnerHaloMesh.position.z = -0.014;
    this._solarSolidCoreMesh.position.z = 0.0;
    this._solarHotNucleusMesh.position.z = 0.012;

    this.solarDiscGroup.add(
      this._solarOuterCoronaMesh,
      this._solarInnerHaloMesh,
      this._solarSolidCoreMesh,
      this._solarHotNucleusMesh
    );
    this.solarDiscGroup.scale.setScalar(0.045);
    this.mesh.add(this.solarDiscGroup);

    // 2. Demon-Lord Eclipse Obsidian Core & Corona Ring (strictly visible ONLY during eclipse_crimson_miasma)
    this._eclipseCoreGeo = buildMicroVoxelEclipseObsidianCoreGeometry();
    this._eclipseGoldRingGeo = buildMicroVoxelEclipseGoldCoronaRingGeometry();
    this._eclipseCrimsonFlareGeo = buildMicroVoxelEclipseCrimsonFlareCrownGeometry();

    this._eclipseCoreMat = new THREE.MeshBasicMaterial({
      color: 0x090208,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      depthTest: true,
      fog: false,
      toneMapped: false,
    });
    this._eclipseGoldRingMat = new THREE.MeshBasicMaterial({
      color: 0xf4b942,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      depthTest: true,
      blending: THREE.AdditiveBlending,
      fog: false,
      toneMapped: false,
    });
    this._eclipseCrimsonFlareMat = new THREE.MeshBasicMaterial({
      color: 0xe63946,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      depthTest: true,
      blending: THREE.AdditiveBlending,
      fog: false,
      toneMapped: false,
    });

    this.eclipseCoronaGroup = new THREE.Group();
    this.eclipseCoronaGroup.name = 'celestial_micro_voxel_eclipse_corona_ring';
    this.eclipseCoronaGroup.visible = false;

    this._eclipseCoreMesh = new THREE.Mesh(this._eclipseCoreGeo, this._eclipseCoreMat);
    this._eclipseGoldRingMesh = new THREE.Mesh(this._eclipseGoldRingGeo, this._eclipseGoldRingMat);
    this._eclipseCrimsonFlareMesh = new THREE.Mesh(
      this._eclipseCrimsonFlareGeo,
      this._eclipseCrimsonFlareMat
    );

    for (const part of [
      this._eclipseCoreMesh,
      this._eclipseGoldRingMesh,
      this._eclipseCrimsonFlareMesh,
    ]) {
      part.frustumCulled = false;
      part.castShadow = false;
      part.receiveShadow = false;
      part.renderOrder = -998;
      part.raycast = () => {};
    }

    this._eclipseGoldRingMesh.position.z = -0.01;
    this._eclipseCrimsonFlareMesh.position.z = -0.02;

    this.eclipseCoronaGroup.add(
      this._eclipseCrimsonFlareMesh,
      this._eclipseGoldRingMesh,
      this._eclipseCoreMesh
    );
    // Placed inside normalized unit sky sphere at radius 0.88 so it scales automatically with camera.far
    this.eclipseCoronaGroup.scale.setScalar(0.052);
    this.mesh.add(this.eclipseCoronaGroup);
  }

  /**
   * Explicitly previews or binds one of the 12 V18 weather states onto the celestial sky dome.
   */
  setWeatherState(weatherInput) {
    if (!weatherInput) {
      this._explicitWeatherId = null;
      return this._activeWeatherId;
    }
    this._explicitWeatherId = resolveV18WeatherProfileId(weatherInput);
    this._activeWeatherId = this._explicitWeatherId;
    return this._activeWeatherId;
  }

  attachToScene(scene) {
    if (scene && this.mesh && this.mesh.parent !== scene) {
      scene.add(this.mesh);
      this.scene = scene;
    }
  }

  getSunDirection(target = new THREE.Vector3()) {
    return target.copy(this.uniforms.uSunDir.value).normalize();
  }

  setSunDirection(sunDir, options = {}) {
    if (sunDir && Number.isFinite(Number(sunDir.x)) && Number.isFinite(Number(sunDir.y)) && Number.isFinite(Number(sunDir.z))) {
      const lenSq = sunDir.x * sunDir.x + sunDir.y * sunDir.y + sunDir.z * sunDir.z;
      if (lenSq > 1e-8) {
        this.uniforms.uSunDir.value.set(sunDir.x, sunDir.y, sunDir.z).normalize();
        if (!options.keepLunarOverride) {
          this._isLunarOverrideActive = false;
          this._trueSolarDir.copy(this.uniforms.uSunDir.value);
        }
      }
    }
    return this.uniforms.uSunDir.value;
  }

  getTrueSolarDirection(target = new THREE.Vector3()) {
    if (this._isLunarOverrideActive) {
      return target.copy(this._trueSolarDir).normalize();
    }
    return target.copy(this.uniforms.uSunDir.value).normalize();
  }

  getOpticalAntiSolarState(overrides = {}) {
    const dir = overrides.trueSolarDir || overrides.sunDir || this.getTrueSolarDirection(this._tmpSunNorm);
    return computeOpticalAntiSolarRainbowState(dir, {
      weatherId: overrides.weatherId || this._activeWeatherId,
      isNight: overrides.isNight ?? this._isLunarOverrideActive,
      daylightFactor: overrides.daylightFactor ?? this.uniforms.uDaylightFactor.value,
      ...overrides,
    });
  }

  _resolveEffectiveQualityTier(requestedTier) {
    let tier = normalizeShaderQualityTier(requestedTier);
    if (this._maxQualityTier && TIER_RANK[this._maxQualityTier] < TIER_RANK[tier]) {
      tier = this._maxQualityTier;
    }
    if (!this._hasStandardDerivatives) {
      tier = SHADER_QUALITY_TIERS.LOW;
    }
    return tier;
  }

  /**
   * Apply an unsheltered pure-data SurfaceFrame to existing sky dome uniforms
   * without allocating materials, mutating defines, or advancing a second clock.
   * Rejects sheltered frames (shelter01 > 0) so indoor samples never leak into the sky.
   */
  applySurfaceFrame(value, overrides = null) {
    if (this._disposed || !this.mesh) return DISPOSED_RESULT;
    const parsed = readSurfaceFrame(value);
    if (parsed.ok === false) return parsed;
    if (parsed.shelter01 > 0) return SHELTERED_SKY_RESULT;

    const hasOverrides = Boolean(overrides && typeof overrides === 'object');
    const effTier = this._resolveEffectiveQualityTier(
      (hasOverrides && overrides.effectiveTier) || parsed.tier
    );
    const isLow = effTier === SHADER_QUALITY_TIERS.LOW;
    const presetFx = SHADER_QUALITY_PRESETS[effTier].effects;

    const sx = parsed.sunDirection.x;
    const sy = parsed.sunDirection.y;
    const sz = parsed.sunDirection.z;
    const rainT = THREE.MathUtils.clamp(parsed.rain01, 0.0, 1.0);
    const isNight = sy < 0.0;
    const dayBlend = THREE.MathUtils.smoothstep(sy, -0.18, 0.34);
    const nightBlend = 1.0 - THREE.MathUtils.smoothstep(sy, -0.20, 0.08);
    const derivedDaylight = THREE.MathUtils.lerp(0.24, 1.0, dayBlend);
    const derivedTwilight = Math.exp(-Math.pow((sy - 0.02) / 0.14, 2));
    const derivedCloud = THREE.MathUtils.clamp(THREE.MathUtils.lerp(0.12, 0.96, rainT), 0.0, 1.0);
    const derivedFog = THREE.MathUtils.clamp(0.00064 * THREE.MathUtils.lerp(1.0, 2.15, rainT), 0.00018, 0.012);

    const cloudCover = hasOverrides && Number.isFinite(overrides.cloudCover)
      ? THREE.MathUtils.clamp(overrides.cloudCover, 0.0, 1.0)
      : derivedCloud;
    const fogDensity = hasOverrides && Number.isFinite(overrides.fogDensity)
      ? THREE.MathUtils.clamp(overrides.fogDensity, 0.00018, 0.012)
      : derivedFog;
    const daylightFactor = hasOverrides && Number.isFinite(overrides.daylightFactor)
      ? overrides.daylightFactor
      : derivedDaylight;
    const twilightStrength = hasOverrides && Number.isFinite(overrides.twilightStrength)
      ? overrides.twilightStrength
      : derivedTwilight;

    const rawAurora = hasOverrides && Number.isFinite(overrides.auroraStrength)
      ? overrides.auroraStrength
      : (presetFx.aurora.enabled && nightBlend >= 0.35 && cloudCover <= 0.72
          ? presetFx.aurora.maxOpacity * ((nightBlend - 0.35) / 0.65) * (1.0 - cloudCover * 0.65)
          : 0.0);
    const auroraStrength = isLow || !presetFx.aurora.enabled
      ? 0.0
      : THREE.MathUtils.clamp(rawAurora, 0.0, presetFx.aurora.maxOpacity);

    const starStrength = hasOverrides && Number.isFinite(overrides.starStrength)
      ? overrides.starStrength
      : THREE.MathUtils.clamp(nightBlend * 1.05 * (1.0 - cloudCover * 0.80), 0.0, 1.0);

    const rawRainbow = hasOverrides && Number.isFinite(overrides.rainbowArcStrength)
      ? overrides.rainbowArcStrength
      : 0.0;
    const rainbowArcStrength = isLow || !presetFx.rainbow.enabled || isNight
      ? 0.0
      : THREE.MathUtils.clamp(rawRainbow, 0.0, 1.0);

    const lightningFlash = hasOverrides && Number.isFinite(overrides.lightningFlash)
      ? overrides.lightningFlash
      : 0.0;
    const hostileGloomMix = hasOverrides && Number.isFinite(overrides.hostileGloomMix)
      ? overrides.hostileGloomMix
      : 0.0;
    const horizonHazeHeight = hasOverrides && Number.isFinite(overrides.horizonHazeHeight)
      ? overrides.horizonHazeHeight
      : computeHorizonHazeHeightForAtmosphere(
          fogDensity,
          hasOverrides && Number.isFinite(overrides.renderDistanceMeters) ? overrides.renderDistanceMeters : 768.0,
          cloudCover,
          hasOverrides && Number.isFinite(overrides.horizonHazeBoost) ? overrides.horizonHazeBoost : 0.0
        );
    const weatherId = hasOverrides
      ? (overrides.v18WeatherId || overrides.weatherId || null)
      : null;
    const subFloor = hasOverrides ? (Number(overrides.subterraneanFloor) || 0) : 0;
    const zenithHex = hasOverrides && overrides.zenithColor?.isColor ? overrides.zenithColor.getHex() : -1;
    const midSkyHex = hasOverrides && overrides.midSkyColor?.isColor ? overrides.midSkyColor.getHex() : -1;
    const horizonHex = hasOverrides && overrides.horizonColor?.isColor ? overrides.horizonColor.getHex() : -1;
    const sunGlowHex = hasOverrides && overrides.sunGlowColor?.isColor ? overrides.sunGlowColor.getHex() : -1;

    const anchorIn = hasOverrides ? overrides.anchorPos : null;
    const camIn = hasOverrides ? overrides.camera : null;
    const ax = Number.isFinite(anchorIn?.x) ? anchorIn.x : 0;
    const ay = Number.isFinite(anchorIn?.y) ? anchorIn.y : 6;
    const az = Number.isFinite(anchorIn?.z) ? anchorIn.z : 0;
    const camFar = typeof camIn?.far === 'number' && Number.isFinite(camIn.far) ? camIn.far : -1;

    const snap = this._lastSurfaceSnap;
    const unchangedOverrides = snap.has &&
      snap.tier === effTier &&
      snap.hasOverrides === hasOverrides &&
      snap.weatherId === weatherId &&
      snap.cloudCover === cloudCover &&
      snap.fogDensity === fogDensity &&
      snap.daylightFactor === daylightFactor &&
      snap.twilightStrength === twilightStrength &&
      snap.auroraStrength === auroraStrength &&
      snap.starStrength === starStrength &&
      snap.rainbowArcStrength === rainbowArcStrength &&
      snap.lightningFlash === lightningFlash &&
      snap.hostileGloomMix === hostileGloomMix &&
      snap.horizonHazeHeight === horizonHazeHeight &&
      snap.subterraneanFloor === subFloor &&
      snap.zenithHex === zenithHex &&
      snap.midSkyHex === midSkyHex &&
      snap.horizonHex === horizonHex &&
      snap.sunGlowHex === sunGlowHex &&
      snap.anchorX === ax &&
      snap.anchorY === ay &&
      snap.anchorZ === az &&
      snap.camFar === camFar;

    if (this.surfaceFrame !== null && sameSurfaceFrame(this.surfaceFrame, parsed) && unchangedOverrides) {
      return UNCHANGED_RESULT;
    }

    this._surfaceSunDirScratch.set(sx, sy, sz).normalize();
    this._surfaceAnchorScratch.set(ax, ay, az);
    const st = this._surfaceStateScratch;
    if (hasOverrides) {
      Object.assign(st, overrides);
    } else if (snap.hasOverrides) {
      for (const key of Object.keys(st)) {
        delete st[key];
      }
    }
    st.sunDir = this._surfaceSunDirScratch;
    st.trueSolarDir = this._surfaceSunDirScratch;
    st.isNight = isNight;
    st.daylightFactor = daylightFactor;
    st.twilightStrength = twilightStrength;
    st.cloudCover = cloudCover;
    st.fogDensity = fogDensity;
    st.auroraStrength = auroraStrength;
    st.starStrength = starStrength;
    st.rainbowArcStrength = rainbowArcStrength;
    st.sunshowerRainbowStrength = rainbowArcStrength;
    st.lightningFlash = lightningFlash;
    st.hostileGloomMix = hostileGloomMix;
    st.horizonHazeHeight = horizonHazeHeight;
    st.subterraneanFloor = subFloor;
    st.v18WeatherId = weatherId;
    if (isLow) {
      st.manaSporeGlow = 0.0;
      st.cirrusStrength = 0.0;
      st.crepuscularStrength = 0.0;
      st.milkyWayStrength = 0.0;
    } else if (effTier === SHADER_QUALITY_TIERS.MEDIUM) {
      st.manaSporeGlow = hasOverrides ? overrides.manaSporeGlow : 0.0;
      st.cirrusStrength = hasOverrides && Number.isFinite(overrides.cirrusStrength) ? overrides.cirrusStrength : undefined;
      st.crepuscularStrength = hasOverrides && Number.isFinite(overrides.crepuscularStrength)
        ? overrides.crepuscularStrength
        : 0.28 * (1.0 - cloudCover * 0.6);
      st.milkyWayStrength = hasOverrides && Number.isFinite(overrides.milkyWayStrength) ? overrides.milkyWayStrength : 0.6;
    } else {
      st.manaSporeGlow = hasOverrides ? overrides.manaSporeGlow : 0.0;
      st.cirrusStrength = hasOverrides && Number.isFinite(overrides.cirrusStrength) ? overrides.cirrusStrength : undefined;
      st.crepuscularStrength = hasOverrides && Number.isFinite(overrides.crepuscularStrength) ? overrides.crepuscularStrength : undefined;
      st.milkyWayStrength = hasOverrides && Number.isFinite(overrides.milkyWayStrength) ? overrides.milkyWayStrength : 1.0;
    }

    this.update(parsed.seconds, this._surfaceAnchorScratch, camIn || null, st);

    snap.has = true;
    snap.tier = effTier;
    snap.hasOverrides = hasOverrides;
    snap.weatherId = weatherId;
    snap.cloudCover = cloudCover;
    snap.fogDensity = fogDensity;
    snap.daylightFactor = daylightFactor;
    snap.twilightStrength = twilightStrength;
    snap.auroraStrength = auroraStrength;
    snap.starStrength = starStrength;
    snap.rainbowArcStrength = rainbowArcStrength;
    snap.lightningFlash = lightningFlash;
    snap.hostileGloomMix = hostileGloomMix;
    snap.horizonHazeHeight = horizonHazeHeight;
    snap.subterraneanFloor = subFloor;
    snap.zenithHex = zenithHex;
    snap.midSkyHex = midSkyHex;
    snap.horizonHex = horizonHex;
    snap.sunGlowHex = sunGlowHex;
    snap.anchorX = ax;
    snap.anchorY = ay;
    snap.anchorZ = az;
    snap.camFar = camFar;
    this.qualityTier = effTier;
    this.surfaceFrame = parsed;
    return APPLIED_RESULT;
  }

  update(timeSec, anchorPos, camera, state = {}) {
    if (!this.mesh) return;

    const ax = anchorPos?.x ?? 0;
    const ay = anchorPos?.y ?? 6;
    const az = anchorPos?.z ?? 0;
    const subFloor = Number(state.subterraneanFloor) || 0;

    // Auto-hide outdoor sky dome when inside isolated subterranean labyrinth quadrant
    if (subFloor >= 1 || Math.abs(ax) > 1600 || Math.abs(az) > 1600 || ay < -25) {
      this.mesh.visible = false;
      this.uniforms.uSunshowerRainbowStrength.value = 0.0;
      this._lastOpticalAntiSolarState = computeOpticalAntiSolarRainbowState(this._trueSolarDir, {
        weatherId: state.v18WeatherId || state.weatherId || this._activeWeatherId,
        subterraneanFloor: Math.max(1, subFloor || 1),
        isSubterranean: true,
      });
      if (this.solarDiscGroup) this.solarDiscGroup.visible = false;
      if (this.eclipseCoronaGroup) this.eclipseCoronaGroup.visible = false;
      return;
    }
    this.mesh.visible = true;

    if (camera?.position) {
      this.mesh.position.copy(camera.position);
    } else {
      this.mesh.position.set(ax, ay, az);
    }

    // Scale dome cleanly inside camera.far (2600m at 48 chunks, 3000m..3850m+ at 64 chunks)
    const camFar = typeof camera?.far === 'number' && camera.far > 80 ? camera.far : 2800;
    const safeRadius = THREE.MathUtils.clamp(camFar * 0.935, 260, 4200);
    this.mesh.scale.setScalar(safeRadius);

    // Resolve active V18 12-weather profile & global shader uniforms
    const rawWeatherInput = state.v18WeatherId || state.weatherId || this._explicitWeatherId || null;
    const resolvedWeatherId = rawWeatherInput ? resolveV18WeatherProfileId(rawWeatherInput) : null;
    const skyPreset = resolvedWeatherId ? CELESTIAL_V18_SKY_PRESETS_12[resolvedWeatherId] : null;
    const v18Profile = resolvedWeatherId ? V18_WEATHER_PROFILES[resolvedWeatherId] : null;
    if (resolvedWeatherId) {
      this._activeWeatherId = resolvedWeatherId;
    }

    const u = this.uniforms;
    const tSec = Number(timeSec) || 0.0;
    u.uTime.value = tSec;

    if (state.zenithColor?.isColor) {
      u.uZenithColor.value.copy(state.zenithColor);
    } else if (skyPreset) {
      u.uZenithColor.value.set(skyPreset.zenithHex);
    }

    if (state.midSkyColor?.isColor) {
      u.uMidSkyColor.value.copy(state.midSkyColor);
    } else if (skyPreset) {
      u.uMidSkyColor.value.set(skyPreset.midSkyHex);
    }

    if (state.horizonColor?.isColor) {
      u.uHorizonColor.value.copy(state.horizonColor);
    } else if (skyPreset) {
      u.uHorizonColor.value.set(skyPreset.horizonHex);
    }

    if (state.sunDir?.isVector3 && state.sunDir.lengthSq() > 1e-6) {
      u.uSunDir.value.copy(state.sunDir).normalize();
    }
    if (state.trueSolarDir?.isVector3 && state.trueSolarDir.lengthSq() > 1e-6) {
      this._trueSolarDir.copy(state.trueSolarDir).normalize();
      this._isLunarOverrideActive = Boolean(state.isNight) || this._trueSolarDir.y <= 0.0;
    } else {
      this._isLunarOverrideActive = Boolean(state.isNight);
      this._trueSolarDir.copy(u.uSunDir.value);
      if (this._isLunarOverrideActive && this._trueSolarDir.y > 0.0) {
        this._trueSolarDir.y = -Math.abs(this._trueSolarDir.y);
        this._trueSolarDir.normalize();
      }
    }

    if (state.sunGlowColor?.isColor) {
      u.uSunGlowColor.value.copy(state.sunGlowColor);
    } else if (skyPreset) {
      u.uSunGlowColor.value.set(skyPreset.sunGlowHex);
    }

    if (state.mieTintColor?.isColor) {
      u.uMieTintColor.value.copy(state.mieTintColor);
    } else if (state.sunGlowColor?.isColor && state.horizonColor?.isColor) {
      this._fallbackMieColor
        .copy(state.horizonColor)
        .multiplyScalar(1.12)
        .lerp(state.sunGlowColor, 0.62);
      u.uMieTintColor.value.copy(this._fallbackMieColor);
    } else if (skyPreset) {
      u.uMieTintColor.value.set(skyPreset.mieTintHex);
    }

    // Resolve V18 Isekai Celestial Strengths (State Overrides -> Weather Preset -> Global Season Shader Uniforms)
    const globalEclipse = Number(GLOBAL_SEASON_SHADER_UNIFORMS?.uEclipseCrimsonTint?.value ?? 0.0) || 0.0;
    const globalManaSpore = Number(GLOBAL_SEASON_SHADER_UNIFORMS?.uManaSporeGlow?.value ?? 0.0) || 0.0;
    const globalRainbow = Number(GLOBAL_SEASON_SHADER_UNIFORMS?.uRainbowArcStrength?.value ?? 0.0) || 0.0;

    const eclipseStrength = THREE.MathUtils.clamp(
      Number(
        state.eclipseCrimsonTint ??
          state.eclipseStrength ??
          skyPreset?.eclipseStrength ??
          v18Profile?.targetEclipseCrimsonTint ??
          globalEclipse
      ) || 0.0,
      0.0,
      1.0
    );
    const manaAuroraTide = THREE.MathUtils.clamp(
      Number(
        state.manaSporeGlow ??
          state.manaAuroraStrength ??
          skyPreset?.manaAuroraTide ??
          v18Profile?.targetManaSporeGlow ??
          globalManaSpore
      ) || 0.0,
      0.0,
      1.25
    );
    const rainbowStrength = THREE.MathUtils.clamp(
      Number(
        state.rainbowArcStrength ??
          state.sunshowerRainbowStrength ??
          skyPreset?.sunshowerRainbow ??
          v18Profile?.rainbowArcBaseStrength ??
          globalRainbow
      ) || 0.0,
      0.0,
      1.0
    );
    const sakuraWarmth = THREE.MathUtils.clamp(
      Number(state.sakuraWarmth ?? skyPreset?.sakuraWarmth ?? 0.0) || 0.0,
      0.0,
      1.0
    );
    const hexagramRuneStrength = THREE.MathUtils.clamp(
      Number(
        state.hexagramRuneStrength ??
          skyPreset?.hexagramRuneStrength ??
          Math.max(manaAuroraTide * 0.94, eclipseStrength * 0.36)
      ) || 0.0,
      0.0,
      1.25
    );

    const opticalRainbow = computeOpticalAntiSolarRainbowState(this._trueSolarDir, {
      weatherId: resolvedWeatherId || this._activeWeatherId,
      isNight: this._isLunarOverrideActive,
      daylightFactor: Number(state.daylightFactor ?? 0.95),
      isOvercastCloudy: Boolean(state.isOvercastCloudy),
      postRainSunbreakTimer: Number(state.postRainSunbreakTimer ?? 0.0),
      subterraneanFloor: subFloor,
    });
    this._lastOpticalAntiSolarState = opticalRainbow;
    const effectiveRainbowVeil = THREE.MathUtils.clamp(
      rainbowStrength * opticalRainbow.opticalVisibilityFactor,
      0.0,
      1.0
    );

    u.uEclipseStrength.value = eclipseStrength;
    u.uManaAuroraTide.value = manaAuroraTide;
    u.uSunshowerRainbowStrength.value = effectiveRainbowVeil;
    u.uSakuraWarmth.value = sakuraWarmth;
    u.uHexagramRuneStrength.value = hexagramRuneStrength;

    const hostileMix = THREE.MathUtils.clamp(
      Number(state.hostileGloomMix ?? skyPreset?.hostileGloomMix ?? eclipseStrength * 0.85) || 0.0,
      0.0,
      1.0
    );
    u.uHostileGloomMix.value = hostileMix;
    if (state.hostileCloudTint?.isColor) {
      u.uHostileCloudTint.value.copy(state.hostileCloudTint);
    } else if (eclipseStrength > 0.35) {
      this._eclipseTintColor.set('#5a1428');
      u.uHostileCloudTint.value.copy(this._eclipseTintColor);
    } else if (state.horizonColor?.isColor) {
      this._fallbackHostileTint.copy(state.horizonColor).multiplyScalar(1.15);
      u.uHostileCloudTint.value.copy(this._fallbackHostileTint);
    }

    const daylight = THREE.MathUtils.clamp(Number(state.daylightFactor ?? 0.95), 0.0, 1.25);
    const twilight = THREE.MathUtils.clamp(Number(state.twilightStrength ?? 0.16), 0.0, 1.25);
    const cloudCover = THREE.MathUtils.clamp(
      Number(state.cloudCover ?? skyPreset?.cloudCover ?? 0.12),
      0.0,
      1.0
    );
    const fogDensity = THREE.MathUtils.clamp(Number(state.fogDensity ?? 0.00064), 0.00018, 0.012);
    const viewMeters = THREE.MathUtils.clamp(
      Number(state.renderDistanceMeters ?? 768.0),
      192.0,
      2048.0
    );

    // Lightning instantaneous response: supports both lightningFlashIntensity and lightningFlash
    const rawLightning = Math.max(
      Number(state.lightningFlashIntensity ?? 0.0) || 0.0,
      Number(state.lightningFlash ?? 0.0) || 0.0
    );
    const lightningFlash = THREE.MathUtils.clamp(rawLightning, 0.0, 1.75);
    const lightningCloudPulse = THREE.MathUtils.clamp(
      Number(state.lightningCloudPulse ?? lightningFlash * 1.18) || 0.0,
      0.0,
      2.0
    );

    u.uDaylightFactor.value = daylight;
    u.uTwilightStrength.value = twilight;
    u.uAuroraStrength.value = THREE.MathUtils.clamp(
      Math.max(Number(state.auroraStrength ?? 0.0) || 0.0, manaAuroraTide * 0.92),
      0.0,
      1.5
    );
    u.uStarStrength.value = THREE.MathUtils.clamp(Number(state.starStrength ?? 0.0), 0.0, 1.2);
    u.uCloudCover.value = cloudCover;
    u.uLightningFlash.value = lightningFlash;
    u.uLightningCloudPulse.value = lightningCloudPulse;
    u.uFogDensity.value = fogDensity;
    u.uRenderDistanceMeters.value = viewMeters;

    u.uHorizonHazeHeight.value =
      typeof state.horizonHazeHeight === 'number' && Number.isFinite(state.horizonHazeHeight)
        ? THREE.MathUtils.clamp(state.horizonHazeHeight, 0.11, 0.36)
        : computeHorizonHazeHeightForAtmosphere(
            fogDensity,
            viewMeters,
            cloudCover,
            state.horizonHazeBoost ?? v18Profile?.horizonHazeBoost ?? 0.0
          );

    u.uMieGlowStrength.value =
      typeof state.mieGlowStrength === 'number' && Number.isFinite(state.mieGlowStrength)
        ? THREE.MathUtils.clamp(state.mieGlowStrength, 0.0, 2.2)
        : v18Profile?.mieScatteringScale ?? 1.0;

    if (typeof state.mieAnisotropy === 'number' && Number.isFinite(state.mieAnisotropy)) {
      u.uMieAnisotropy.value = THREE.MathUtils.clamp(state.mieAnisotropy, 0.35, 0.92);
    }

    if (typeof state.cirrusStrength === 'number' && Number.isFinite(state.cirrusStrength)) {
      u.uCirrusStrength.value = THREE.MathUtils.clamp(state.cirrusStrength, 0.0, 1.2);
    } else {
      u.uCirrusStrength.value = THREE.MathUtils.clamp(
        0.28 + twilight * 0.24 + cloudCover * 0.22 + sakuraWarmth * 0.16,
        0.15,
        0.92
      );
    }

    if (typeof state.crepuscularStrength === 'number' && Number.isFinite(state.crepuscularStrength)) {
      u.uCrepuscularStrength.value = THREE.MathUtils.clamp(state.crepuscularStrength, 0.0, 1.2);
    } else {
      u.uCrepuscularStrength.value = THREE.MathUtils.clamp(
        0.32 + twilight * 0.42 + effectiveRainbowVeil * 0.34,
        0.15,
        1.05
      );
    }

    if (typeof state.milkyWayStrength === 'number' && Number.isFinite(state.milkyWayStrength)) {
      u.uMilkyWayStrength.value = THREE.MathUtils.clamp(state.milkyWayStrength, 0.0, 1.6);
    }

    // Update 3D Stepped Micro-Voxel Solid Daytime Solar Core + Soft Stepped Solar Corona
    if (this.solarDiscGroup) {
      this._tmpSunNorm.copy(this._trueSolarDir).normalize();
      const daySunHorizonGate = THREE.MathUtils.smoothstep(this._tmpSunNorm.y, 0.004, 0.12);
      const cloudTransmittance = 1.0 - cloudCover * 0.84;
      const nonEclipseGate = 1.0 - THREE.MathUtils.smoothstep(eclipseStrength, 0.22, 0.82);
      const solarVis =
        !this._isLunarOverrideActive
          ? daySunHorizonGate * cloudTransmittance * nonEclipseGate * (1.0 - hostileMix * 0.65)
          : 0.0;
      if (solarVis > 0.025) {
        this.solarDiscGroup.visible = true;
        this.solarDiscGroup.position.copy(this._tmpSunNorm).multiplyScalar(0.886);
        if (this._tmpSunNorm.z < -0.9999) {
          this.solarDiscGroup.quaternion.set(0, 1, 0, 0);
        } else {
          this.solarDiscGroup.quaternion.setFromUnitVectors(_LOCAL_PLUS_Z, this._tmpSunNorm);
        }
        const sunBreath = 1.0 + 0.016 * Math.sin(tSec * 1.45);
        this.solarDiscGroup.scale.setScalar(0.044 * sunBreath);

        const warmMix = THREE.MathUtils.clamp(twilight * 0.85 + sakuraWarmth * 0.25, 0.0, 1.0);
        this._solarCoreMat.color.setRGB(1.0, 0.972 - warmMix * 0.14, 0.875 - warmMix * 0.34);
        this._solarInnerHaloMat.color.setRGB(1.0, 0.88 - warmMix * 0.22, 0.58 - warmMix * 0.26);
        this._solarOuterCoronaMat.color.setRGB(1.0, 0.74 - warmMix * 0.24, 0.38 - warmMix * 0.18);

        this._solarHotNucleusMat.opacity = THREE.MathUtils.clamp(solarVis * 0.98, 0.0, 0.98);
        this._solarCoreMat.opacity = THREE.MathUtils.clamp(solarVis * 0.96, 0.0, 0.96);
        this._solarInnerHaloMat.opacity = THREE.MathUtils.clamp(solarVis * 0.36, 0.0, 0.38);
        this._solarOuterCoronaMat.opacity = THREE.MathUtils.clamp(solarVis * 0.17, 0.0, 0.20);
      } else {
        this.solarDiscGroup.visible = false;
      }
    }

    // Update 3D Stepped Micro-Voxel Demon-Lord Eclipse Corona Ring Assembly (strictly eclipseStrength >= 0.32)
    if (this.eclipseCoronaGroup) {
      this._tmpSunNorm.copy(this._trueSolarDir).normalize();
      const sunHorizonGate = THREE.MathUtils.smoothstep(this._tmpSunNorm.y, 0.015, 0.14);
      const coronaAlpha = eclipseStrength >= 0.32 ? eclipseStrength * sunHorizonGate : 0.0;
      if (coronaAlpha > 0.12) {
        this.eclipseCoronaGroup.visible = true;
        this.eclipseCoronaGroup.position.copy(this._tmpSunNorm).multiplyScalar(0.88);
        if (this._tmpSunNorm.z < -0.9999) {
          this.eclipseCoronaGroup.quaternion.set(0, 1, 0, 0);
        } else {
          this.eclipseCoronaGroup.quaternion.setFromUnitVectors(_LOCAL_PLUS_Z, this._tmpSunNorm);
        }
        const breath = 1.0 + 0.045 * Math.sin(tSec * 2.4);
        this.eclipseCoronaGroup.scale.setScalar(0.052 * breath);
        this._eclipseGoldRingMesh.rotation.z = tSec * 0.24;
        this._eclipseCrimsonFlareMesh.rotation.z = -tSec * 0.15;
        this._eclipseCoreMat.opacity = THREE.MathUtils.clamp(coronaAlpha * 0.96, 0.0, 0.98);
        this._eclipseGoldRingMat.opacity = THREE.MathUtils.clamp(coronaAlpha * 0.92, 0.0, 0.96);
        this._eclipseCrimsonFlareMat.opacity = THREE.MathUtils.clamp(coronaAlpha * 0.78, 0.0, 0.88);
      } else {
        this.eclipseCoronaGroup.visible = false;
      }
    }
  }

  getUniformSnapshot() {
    const u = this.uniforms;
    return {
      activeWeatherId: this._activeWeatherId,
      supportedWeatherProfileCount: V18_WEATHER_PROFILE_IDS.length,
      zenithColorHex: `#${u.uZenithColor.value.getHexString()}`,
      midSkyColorHex: `#${u.uMidSkyColor.value.getHexString()}`,
      horizonColorHex: `#${u.uHorizonColor.value.getHexString()}`,
      hostileGloomMix: Number(u.uHostileGloomMix.value.toFixed(4)),
      hostileCloudTintHex: `#${u.uHostileCloudTint.value.getHexString()}`,
      cloudCover: Number(u.uCloudCover.value.toFixed(4)),
      cirrusStrength: Number(u.uCirrusStrength.value.toFixed(4)),
      crepuscularStrength: Number(u.uCrepuscularStrength.value.toFixed(4)),
      milkyWayStrength: Number(u.uMilkyWayStrength.value.toFixed(4)),
      ozoneTwilightDepth: Number(u.uOzoneTwilightDepth.value.toFixed(4)),
      mieGlowStrength: Number(u.uMieGlowStrength.value.toFixed(4)),
      horizonHazeHeight: Number(u.uHorizonHazeHeight.value.toFixed(4)),
      eclipseStrength: Number(u.uEclipseStrength.value.toFixed(4)),
      eclipseCoronaVisible: Boolean(this.eclipseCoronaGroup?.visible),
      manaAuroraTide: Number(u.uManaAuroraTide.value.toFixed(4)),
      hexagramRuneStrength: Number(u.uHexagramRuneStrength.value.toFixed(4)),
      sakuraWarmth: Number(u.uSakuraWarmth.value.toFixed(4)),
      sunshowerRainbowStrength: Number(u.uSunshowerRainbowStrength.value.toFixed(4)),
      solarElevationDeg: this._lastOpticalAntiSolarState?.solarElevationDeg ?? 0,
      opticalRainbowVisibility: this._lastOpticalAntiSolarState?.opticalVisibilityFactor ?? 0,
      antiSolarDir: this._lastOpticalAntiSolarState?.antiSolarDir ?? null,
      lightningFlash: Number(u.uLightningFlash.value.toFixed(4)),
      lightningCloudPulse: Number(u.uLightningCloudPulse.value.toFixed(4)),
    };
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    this.surfaceFrame = null;
    this._lastSurfaceSnap.has = false;
    if (this.solarDiscGroup) {
      if (this.solarDiscGroup.parent) {
        this.solarDiscGroup.parent.remove(this.solarDiscGroup);
      }
      this.solarDiscGroup = null;
    }
    this._solarCoreGeo?.dispose();
    this._solarInnerHaloGeo?.dispose();
    this._solarOuterCoronaGeo?.dispose();
    this._solarHotNucleusMat?.dispose();
    this._solarCoreMat?.dispose();
    this._solarInnerHaloMat?.dispose();
    this._solarOuterCoronaMat?.dispose();
    this._solarCoreGeo = null;
    this._solarInnerHaloGeo = null;
    this._solarOuterCoronaGeo = null;
    this._solarHotNucleusMat = null;
    this._solarCoreMat = null;
    this._solarInnerHaloMat = null;
    this._solarOuterCoronaMat = null;

    if (this.eclipseCoronaGroup) {
      if (this.eclipseCoronaGroup.parent) {
        this.eclipseCoronaGroup.parent.remove(this.eclipseCoronaGroup);
      }
      this.eclipseCoronaGroup = null;
    }
    this._eclipseCoreGeo?.dispose();
    this._eclipseGoldRingGeo?.dispose();
    this._eclipseCrimsonFlareGeo?.dispose();
    this._eclipseCoreMat?.dispose();
    this._eclipseGoldRingMat?.dispose();
    this._eclipseCrimsonFlareMat?.dispose();
    this._eclipseCoreGeo = null;
    this._eclipseGoldRingGeo = null;
    this._eclipseCrimsonFlareGeo = null;
    this._eclipseCoreMat = null;
    this._eclipseGoldRingMat = null;
    this._eclipseCrimsonFlareMat = null;

    if (this.mesh) {
      if (this.mesh.parent) {
        this.mesh.parent.remove(this.mesh);
      }
      this.mesh = null;
    }
    if (this._geometry) {
      this._geometry.dispose();
      this._geometry = null;
    }
    if (this._material) {
      this._material.dispose();
      this._material = null;
    }
  }
}

export default CelestialSkyAndAuroraDome3D;
