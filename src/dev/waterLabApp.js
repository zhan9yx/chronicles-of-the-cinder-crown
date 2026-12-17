/**
 * @file src/dev/waterLabApp.js
 * Standalone 3D Water Prototype Comparison Lab (`water-lab.html`).
 *
 * Strictly zero `src/content/packs/**` or `PackSources.js` imports.
 * Compares 4 live modes on a shared procedural micro-voxel coastal cove:
 *   - baseline: real repository `WaterShaderFactory` + `FixtureWaterMaterial`
 *   - a: optical continuous water (depth absorption, bleed-free refraction,
 *        half-res planar reflection, projected Voronoi caustics, shore foam,
 *        128x128 CPU 2.5D ripple field + buoyancy, volumetric waterfall,
 *        seamless underwater mode with god-rays, marine snow & Snell's window)
 *   - b: stepped 3D voxel volumetric fluid (24x16x24 mass-conserving cellular
 *        automata, face-culled remesher, dam/remove blocks, pour water, sluice
 *        gate, campfire extinguish, voxel-driven buoyancy)
 *   - c: hybrid world water (macro optical lagoon + upper/mid 3D voxel basin,
 *        live overflow-coupled waterfall & ripples, dynamic stone wetness,
 *        phase changes: liquid / ice / boil)
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SHADER_QUALITY_TIERS } from '../engine/ShaderQuality.js';
import { surfaceFrame } from '../core/asset_runtime/SurfaceFrame.js';
import {
  WATER_MATERIAL_ROLES,
  createWaterShaderFactory,
} from '../engine/shaders/WaterShaderFactory.js';
import { fixtureWaterMaterial } from '../engine/shaders/FixtureWaterMaterial.js';

/* ============================================================================
 * CONSTANTS & WORLD DIMENSIONS
 * ========================================================================== */

const GX = 24;
const GY = 16;
const GZ = 24;
const OX = -12;
const OY = -7;
const OZ = -12;
const LAGOON_Y = -0.18;
const CUTAWAY_GZ = 22; // gz >= 22 is the removable front retaining wall (z >= 10)
const CUTAWAY_Z = OZ + CUTAWAY_GZ; // 10.0

// 2.5D lagoon ripple simulation grid
const RIP_N = 128;
const RIP_MIN_X = -11.0;
const RIP_MAX_X = 11.0;
const RIP_MIN_Z = -1.5;
const RIP_MAX_Z = 10.0;
const RIP_W = RIP_MAX_X - RIP_MIN_X;
const RIP_D = RIP_MAX_Z - RIP_MIN_Z;

// Voxel terrain material IDs
const MAT_AIR = 0;
const MAT_STONE = 1;
const MAT_STONE_DARK = 2;
const MAT_STONE_MOSS = 3;
const MAT_GRASS = 4;
const MAT_SAND = 5;
const MAT_SAND_DEEP = 6;
const MAT_ABYSS = 7;
const MAT_CARVED = 8;
const MAT_DAM_USER = 9;
const MAT_GATE = 10;

const VOXEL_COLORS = {
  [MAT_STONE]: [0x8b9496, 0x7f888b, 0x959ea0, 0x767f82],
  [MAT_STONE_DARK]: [0x586369, 0x4f5a60, 0x626e74, 0x475157],
  [MAT_STONE_MOSS]: [0x6e856d, 0x637a63, 0x7a9074, 0x5c725d],
  [MAT_GRASS]: [0x6d9953, 0x628d49, 0x78a45c, 0x5b8444],
  [MAT_SAND]: [0xe2cfa4, 0xdac69a, 0xe8d7b0, 0xd2bd91],
  [MAT_SAND_DEEP]: [0xa6a997, 0x989d8c, 0xb1b3a0, 0x8d9384],
  [MAT_ABYSS]: [0x3b4d5a, 0x334450, 0x445764, 0x2d3c47],
  [MAT_CARVED]: [0xb8b2a3, 0xaca696, 0xc2bcb0, 0xa29c8d],
  [MAT_DAM_USER]: [0xc48f5a, 0xb8824e, 0xce9a66, 0xad7744],
  [MAT_GATE]: [0x6e472b, 0x623e24, 0x795032, 0x593720],
};

// Sluice gate voxel coordinates (mid basin front spillway)
const GATE_CELLS = [
  [11, 9, 10],
  [12, 9, 10],
];

// Campfire coordinates on the mid right terrace (adjacent to low overflow lip)
const FIRE_CELL = { gx: 16, gy: 9, gz: 8 };
const FIRE_POS = new THREE.Vector3(OX + FIRE_CELL.gx + 0.5, OY + FIRE_CELL.gy + 0.02, OZ + FIRE_CELL.gz + 0.5);

// Emergent stone pillars (used for geometry + solid ripple mask)
const EMERGENT_PILLARS = [
  { x: 4.8, z: 2.8, r: 0.72, yMin: -4.2, yMax: 2.85 },
  { x: -3.8, z: 3.2, r: 0.65, yMin: -4.2, yMax: 1.95 },
];

// Scheme copy metadata
const SCHEME_META = {
  baseline: {
    title: '对照：当前仓库方案',
    body: '直接调用仓库真实 WaterShaderFactory（MEDIUM）与 FixtureWaterMaterial（pool/cascade）。无深度缓冲折射、无真实倒影、无水下焦散与水下过渡、无交互流体物理，便于直观对比。',
  },
  a: {
    title: '方案 A：光学连续水体 + 2.5D 涟漪场',
    body: '非 MSAA 深度缓冲重建真实水深，Beer-Lambert 指数吸收 + 防渗色折射 + 半分辨率平面倒影 + 双层投影焦散 + 岸线泡沫；CPU 128x128 浅水波纹场驱动实时涟漪与精准浮力，并支持无缝潜入水下与 Snell 窗口。',
  },
  b: {
    title: '方案 B：阶梯体素容积水 + 细胞自动机',
    body: '24x16x24 质量守恒 3D 体素流体网格（垂直下落 + 四邻域扩散）与隐藏内部面的动态重网格。支持全场景筑坝拆坝、倒一桶水、开合闸门、淹没熄灭篝火，以及浮箱随体素水位抬升。',
  },
  c: {
    title: '方案 C：混合世界水体（推荐）',
    body: '宏观潟湖采用真实深度吸收、折射、平面倒影、投影焦散与 2.5D 涟漪浮力；上中层泉池与水渠采用 3D 体素细胞自动机并平滑光学着色，实时溢流边缘检测驱动重力抛物线瀑布、落水白沫与涟漪，支持筑坝断流、改道与结冰/沸腾相变。',
  },
};

const TOOL_HINTS = {
  orbit: '拖拽旋转视角，滚轮缩放，可自由潜入水面以下；按住 Shift 点击湖面直接拨水',
  ripple: '点击或拖拽湖面激起实时扩散涟漪与泡沫（右键拖拽仍可旋转视角）',
  drop: '点击湖面任意位置抛入新的木箱、浮桶、灯笼或沉石（右键拖拽可旋转）',
  dam: '点击上中层水渠或地面放置/拆除橙褐色筑坝石块，堵住或改道水流',
  pour: '点击任意体素格点倒入大量水体（倒在右侧篝火旁可熄灭火焰并冒出蒸汽）',
};

const TIME_PRESETS = {
  noon: {
    sunDir: new THREE.Vector3(0.56, 0.72, 0.42).normalize(),
    sunColor: new THREE.Color(0xfff5e4),
    sunIntensity: 2.35,
    hemiSky: new THREE.Color(0x8ec8f2),
    hemiGround: new THREE.Color(0x5b5244),
    hemiIntensity: 1.05,
    fillColor: new THREE.Color(0x8ad0e8),
    fillIntensity: 0.42,
    skyZenith: new THREE.Color(0x276fb3),
    skyHorizon: new THREE.Color(0xb9dff2),
    skyGround: new THREE.Color(0x4b6a7a),
    sunGlow: new THREE.Color(0xfff3cf),
    fogColor: new THREE.Color(0xb8dcf0),
    fogDensity: 0.0085,
    uwFogColor: new THREE.Color(0x0c5b73),
    uwFogBase: 0.048,
    shallowScatter: new THREE.Color(0x2ac4b8),
    deepScatter: new THREE.Color(0x062f4f),
    ambientLight: new THREE.Color(0x9bc4d8),
    keyIrradiance: 1.0,
    lightLevel: 1.0,
    causticScale: 1.0,
    specScale: 1.0,
    nightFactor: 0.0,
    stars: 0.0,
    exposure: 1.08,
  },
  dusk: {
    sunDir: new THREE.Vector3(0.78, 0.24, -0.58).normalize(),
    sunColor: new THREE.Color(0xffb470),
    sunIntensity: 2.15,
    hemiSky: new THREE.Color(0xe69878),
    hemiGround: new THREE.Color(0x3b313a),
    hemiIntensity: 0.85,
    fillColor: new THREE.Color(0x7c6a82),
    fillIntensity: 0.22,
    skyZenith: new THREE.Color(0x24345c),
    skyHorizon: new THREE.Color(0xf29f6d),
    skyGround: new THREE.Color(0x3a2c33),
    sunGlow: new THREE.Color(0xffcb80),
    fogColor: new THREE.Color(0xd99672),
    fogDensity: 0.011,
    uwFogColor: new THREE.Color(0x104152),
    uwFogBase: 0.056,
    shallowScatter: new THREE.Color(0x2d9b94),
    deepScatter: new THREE.Color(0x08233a),
    ambientLight: new THREE.Color(0x9c726c),
    keyIrradiance: 0.74,
    lightLevel: 0.62,
    causticScale: 0.52,
    specScale: 0.88,
    nightFactor: 0.28,
    stars: 0.25,
    exposure: 1.04,
  },
  night: {
    sunDir: new THREE.Vector3(-0.42, 0.62, -0.66).normalize(),
    sunColor: new THREE.Color(0x98bef2),
    sunIntensity: 0.64,
    hemiSky: new THREE.Color(0x2d4872),
    hemiGround: new THREE.Color(0x131f2e),
    hemiIntensity: 0.56,
    fillColor: new THREE.Color(0x34527c),
    fillIntensity: 0.16,
    skyZenith: new THREE.Color(0x030816),
    skyHorizon: new THREE.Color(0x102038),
    skyGround: new THREE.Color(0x060d18),
    sunGlow: new THREE.Color(0xaecaf2),
    fogColor: new THREE.Color(0x0d1b30),
    fogDensity: 0.0115,
    uwFogColor: new THREE.Color(0x041524),
    uwFogBase: 0.054,
    shallowScatter: new THREE.Color(0x0b384a),
    deepScatter: new THREE.Color(0x020c16),
    ambientLight: new THREE.Color(0x2f4d74),
    keyIrradiance: 0.18,
    lightLevel: 0.14,
    causticScale: 0.11,
    specScale: 0.24,
    nightFactor: 1.0,
    stars: 1.0,
    exposure: 1.04,
  },
};

const CAMERA_PRESETS = {
  overview: {
    pos: new THREE.Vector3(17.8, 13.8, 22.8),
    target: new THREE.Vector3(0.0, -0.3, 0.2),
    cutaway: null,
  },
  reflection: {
    pos: new THREE.Vector3(7.2, 1.35, 8.9),
    target: new THREE.Vector3(-0.9, 1.35, -3.8),
    cutaway: null,
  },
  waterfall: {
    pos: new THREE.Vector3(5.6, 3.6, 5.4),
    target: new THREE.Vector3(0.5, 1.8, -2.5),
    cutaway: null,
  },
  underwater: {
    pos: new THREE.Vector3(0.4, -4.4, 8.9),
    target: new THREE.Vector3(0.4, 0.1, 1.8),
    cutaway: null,
  },
  dam: {
    pos: new THREE.Vector3(5.8, 11.2, 4.8),
    target: new THREE.Vector3(0.9, 2.8, -4.8),
    cutaway: null,
  },
  cutaway: {
    pos: new THREE.Vector3(0.0, 0.25, 22.2),
    target: new THREE.Vector3(0.0, -2.0, 2.4),
    cutaway: true,
  },
};

/* ============================================================================
 * HELPERS
 * ========================================================================== */

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function vIndex(x, y, z) {
  return x + z * GX + y * GX * GZ;
}

function inGrid(x, y, z) {
  return x >= 0 && x < GX && y >= 0 && y < GY && z >= 0 && z < GZ;
}

function formatTris(n) {
  if (n >= 100000) return `${Math.round(n / 1000)}k`;
  if (n >= 10000) return `${(n / 1000).toFixed(1)}k`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

/** Roving-tabindex fallback when native `focusgroup` is unsupported. */
function installToolbarFocusFallback(bar) {
  if (!bar || 'focusGroup' in HTMLElement.prototype) return;
  const getItems = () => Array.from(bar.querySelectorAll('button:not([hidden])'));
  const syncInitial = () => {
    const items = getItems();
    const activeIdx = Math.max(0, items.findIndex((b) => b.getAttribute('aria-pressed') === 'true'));
    items.forEach((b, i) => {
      b.tabIndex = i === activeIdx ? 0 : -1;
    });
  };
  syncInitial();
  bar.addEventListener('focusin', (e) => {
    const items = getItems();
    if (!items.includes(e.target)) return;
    items.forEach((b) => {
      b.tabIndex = b === e.target ? 0 : -1;
    });
  });
  bar.addEventListener('keydown', (e) => {
    const items = getItems();
    const idx = items.indexOf(document.activeElement);
    if (idx < 0) return;
    const vertical = bar.getAttribute('aria-orientation') === 'vertical';
    const rtl = getComputedStyle(bar).direction === 'rtl';
    let next = -1;
    if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = items.length - 1;
    else if (vertical && e.key === 'ArrowDown') next = (idx + 1) % items.length;
    else if (vertical && e.key === 'ArrowUp') next = (idx - 1 + items.length) % items.length;
    else if (!vertical && e.key === 'ArrowRight') next = (idx + (rtl ? -1 : 1) + items.length) % items.length;
    else if (!vertical && e.key === 'ArrowLeft') next = (idx + (rtl ? 1 : -1) + items.length) % items.length;
    if (next >= 0) {
      e.preventDefault();
      items[next].focus();
    }
  });
}

/* ============================================================================
 * 2.5D CPU SHALLOW-WATER RIPPLE FIELD (128x128)
 * ========================================================================== */

class RippleField2D {
  constructor() {
    this.n = RIP_N;
    const len = this.n * this.n;
    this.prev = new Float32Array(len);
    this.curr = new Float32Array(len);
    this.next = new Float32Array(len);
    this.foam = new Float32Array(len);
    this.solid = new Uint8Array(len);
    this.texData = new Uint8Array(len * 4);
    this.texture = new THREE.DataTexture(this.texData, this.n, this.n, THREE.RGBAFormat);
    this.texture.minFilter = THREE.LinearFilter;
    this.texture.magFilter = THREE.LinearFilter;
    this.texture.wrapS = THREE.ClampToEdgeWrapping;
    this.texture.wrapT = THREE.ClampToEdgeWrapping;
    this.texture.needsUpdate = true;
    this._accum = 0;
  }

  bakeSolidMask(terrain) {
    const n = this.n;
    for (let j = 0; j < n; j += 1) {
      const wz = RIP_MIN_Z + ((j + 0.5) / n) * RIP_D;
      for (let i = 0; i < n; i += 1) {
        const wx = RIP_MIN_X + ((i + 0.5) / n) * RIP_W;
        let isSolid = 0;
        const gx = Math.floor(wx - OX);
        const gz = Math.floor(wz - OZ);
        if (gx < 1 || gx >= GX - 1 || gz < 11 || gz >= CUTAWAY_GZ) {
          isSolid = 1;
        } else if (terrain.getTopY(gx, gz) >= LAGOON_Y - 0.05) {
          isSolid = 1;
        } else {
          for (let p = 0; p < EMERGENT_PILLARS.length; p += 1) {
            const pil = EMERGENT_PILLARS[p];
            if (Math.hypot(wx - pil.x, wz - pil.z) < pil.r + 0.08) {
              isSolid = 1;
              break;
            }
          }
        }
        this.solid[i + j * n] = isSolid;
      }
    }
  }

  clear() {
    this.prev.fill(0);
    this.curr.fill(0);
    this.next.fill(0);
    this.foam.fill(0);
    this.uploadTexture();
  }

  disturb(wx, wz, strength = 0.22, radius = 0.55, foamAmt = 0.0) {
    const n = this.n;
    const u = (wx - RIP_MIN_X) / RIP_W;
    const v = (wz - RIP_MIN_Z) / RIP_D;
    if (u < 0 || u > 1 || v < 0 || v > 1) return;
    const cx = u * n;
    const cz = v * n;
    const rx = Math.max(1, Math.ceil((radius / RIP_W) * n));
    const rz = Math.max(1, Math.ceil((radius / RIP_D) * n));
    const x0 = Math.max(1, Math.floor(cx - rx));
    const x1 = Math.min(n - 2, Math.ceil(cx + rx));
    const z0 = Math.max(1, Math.floor(cz - rz));
    const z1 = Math.min(n - 2, Math.ceil(cz + rz));
    for (let j = z0; j <= z1; j += 1) {
      const dz = ((j - cz) / rz);
      for (let i = x0; i <= x1; i += 1) {
        const dx = ((i - cx) / rx);
        const r2 = dx * dx + dz * dz;
        if (r2 >= 1.0) continue;
        const idx = i + j * n;
        if (this.solid[idx]) continue;
        const fall = Math.cos(Math.sqrt(r2) * Math.PI * 0.5);
        const w = fall * fall;
        this.curr[idx] = clamp(this.curr[idx] + strength * w, -0.55, 0.55);
        if (foamAmt > 0.0) {
          this.foam[idx] = clamp(this.foam[idx] + foamAmt * w, 0.0, 1.0);
        }
      }
    }
  }

  step(dt, freezeAmt = 0.0) {
    const fixed = 1 / 60;
    this._accum = Math.min(this._accum + dt, 0.08);
    const damp = lerp(0.985, 0.72, freezeAmt);
    const c2 = 0.21 * (1.0 - freezeAmt * 0.92);
    const n = this.n;

    while (this._accum >= fixed) {
      this._accum -= fixed;
      const { prev, curr, next, foam, solid } = this;
      for (let j = 1; j < n - 1; j += 1) {
        const row = j * n;
        for (let i = 1; i < n - 1; i += 1) {
          const idx = row + i;
          if (solid[idx]) {
            next[idx] = 0;
            foam[idx] *= 0.85;
            continue;
          }
          const c = curr[idx];
          const l = solid[idx - 1] ? c * 0.85 : curr[idx - 1];
          const r = solid[idx + 1] ? c * 0.85 : curr[idx + 1];
          const u = solid[idx - n] ? c * 0.85 : curr[idx - n];
          const d = solid[idx + n] ? c * 0.85 : curr[idx + n];
          const lap = l + r + u + d - 4.0 * c;
          let nh = (2.0 * c - prev[idx] + c2 * lap) * damp;
          next[idx] = clamp(nh, -0.55, 0.55);
          foam[idx] *= 0.966;
        }
      }
      this.prev = curr;
      this.curr = next;
      this.next = prev;
    }
    this.uploadTexture();
  }

  uploadTexture() {
    const n = this.n;
    const { curr, foam, texData } = this;
    for (let j = 0; j < n; j += 1) {
      const jm = j > 0 ? j - 1 : j;
      const jp = j < n - 1 ? j + 1 : j;
      const row = j * n;
      for (let i = 0; i < n; i += 1) {
        const im = i > 0 ? i - 1 : i;
        const ip = i < n - 1 ? i + 1 : i;
        const idx = row + i;
        const h = curr[idx];
        const dhdx = (curr[row + ip] - curr[row + im]) * 2.4;
        const dhdz = (curr[jp * n + i] - curr[jm * n + i]) * 2.4;
        const o = idx * 4;
        texData[o] = clamp(Math.round((0.5 + h * 1.8) * 255), 0, 255);
        texData[o + 1] = clamp(Math.round((0.5 + dhdx) * 255), 0, 255);
        texData[o + 2] = clamp(Math.round((0.5 + dhdz) * 255), 0, 255);
        texData[o + 3] = clamp(Math.round(foam[idx] * 255), 0, 255);
      }
    }
    this.texture.needsUpdate = true;
  }

  sample(wx, wz) {
    const n = this.n;
    const fx = ((wx - RIP_MIN_X) / RIP_W) * (n - 1);
    const fz = ((wz - RIP_MIN_Z) / RIP_D) * (n - 1);
    if (fx < 0 || fx >= n - 1 || fz < 0 || fz >= n - 1) {
      return { h: 0, dhdx: 0, dhdz: 0 };
    }
    const i = fx | 0;
    const j = fz | 0;
    const tx = fx - i;
    const tz = fz - j;
    const idx = i + j * n;
    const h00 = this.curr[idx];
    const h10 = this.curr[idx + 1];
    const h01 = this.curr[idx + n];
    const h11 = this.curr[idx + n + 1];
    const h0 = h00 + (h10 - h00) * tx;
    const h1 = h01 + (h11 - h01) * tx;
    const h = h0 + (h1 - h0) * tz;
    const dhdx = ((h10 - h00) * (1 - tz) + (h11 - h01) * tz) * (n / RIP_W);
    const dhdz = ((h01 - h00) * (1 - tx) + (h11 - h10) * tx) * (n / RIP_D);
    return { h, dhdx, dhdz };
  }

  dispose() {
    this.texture.dispose();
  }
}

/* ============================================================================
 * 3D VOXEL TERRAIN + FACE-CULLED MESHER WITH BAKED AO
 * ========================================================================== */

const FACES = [
  { // +Y
    dir: [0, 1, 0],
    corners: [
      { pos: [0, 1, 1], ao: [[-1, 1, 0], [0, 1, 1], [-1, 1, 1]] },
      { pos: [1, 1, 1], ao: [[1, 1, 0], [0, 1, 1], [1, 1, 1]] },
      { pos: [1, 1, 0], ao: [[1, 1, 0], [0, 1, -1], [1, 1, -1]] },
      { pos: [0, 1, 0], ao: [[-1, 1, 0], [0, 1, -1], [-1, 1, -1]] },
    ],
  },
  { // -Y
    dir: [0, -1, 0],
    corners: [
      { pos: [0, 0, 0], ao: [[-1, -1, 0], [0, -1, -1], [-1, -1, -1]] },
      { pos: [1, 0, 0], ao: [[1, -1, 0], [0, -1, -1], [1, -1, -1]] },
      { pos: [1, 0, 1], ao: [[1, -1, 0], [0, -1, 1], [1, -1, 1]] },
      { pos: [0, 0, 1], ao: [[-1, -1, 0], [0, -1, 1], [-1, -1, 1]] },
    ],
  },
  { // +X
    dir: [1, 0, 0],
    corners: [
      { pos: [1, 0, 1], ao: [[1, -1, 0], [1, 0, 1], [1, -1, 1]] },
      { pos: [1, 0, 0], ao: [[1, -1, 0], [1, 0, -1], [1, -1, -1]] },
      { pos: [1, 1, 0], ao: [[1, 1, 0], [1, 0, -1], [1, 1, -1]] },
      { pos: [1, 1, 1], ao: [[1, 1, 0], [1, 0, 1], [1, 1, 1]] },
    ],
  },
  { // -X
    dir: [-1, 0, 0],
    corners: [
      { pos: [0, 0, 0], ao: [[-1, -1, 0], [-1, 0, -1], [-1, -1, -1]] },
      { pos: [0, 0, 1], ao: [[-1, -1, 0], [-1, 0, 1], [-1, -1, 1]] },
      { pos: [0, 1, 1], ao: [[-1, 1, 0], [-1, 0, 1], [-1, 1, 1]] },
      { pos: [0, 1, 0], ao: [[-1, 1, 0], [-1, 0, -1], [-1, 1, -1]] },
    ],
  },
  { // +Z
    dir: [0, 0, 1],
    corners: [
      { pos: [0, 0, 1], ao: [[-1, 0, 1], [0, -1, 1], [-1, -1, 1]] },
      { pos: [1, 0, 1], ao: [[1, 0, 1], [0, -1, 1], [1, -1, 1]] },
      { pos: [1, 1, 1], ao: [[1, 0, 1], [0, 1, 1], [1, 1, 1]] },
      { pos: [0, 1, 1], ao: [[-1, 0, 1], [0, 1, 1], [-1, 1, 1]] },
    ],
  },
  { // -Z
    dir: [0, 0, -1],
    corners: [
      { pos: [1, 0, 0], ao: [[1, 0, -1], [0, -1, -1], [1, -1, -1]] },
      { pos: [0, 0, 0], ao: [[-1, 0, -1], [0, -1, -1], [-1, -1, -1]] },
      { pos: [0, 1, 0], ao: [[-1, 0, -1], [0, 1, -1], [-1, 1, -1]] },
      { pos: [1, 1, 0], ao: [[1, 0, -1], [0, 1, -1], [1, 1, -1]] },
    ],
  },
];

const AO_CURVE = [0.46, 0.66, 0.84, 1.0];

class VoxelTerrain {
  constructor() {
    this.voxels = new Uint8Array(GX * GY * GZ);
    this.gateClosed = false;
    this.buildInitialLayout();
  }

  get(x, y, z) {
    if (!inGrid(x, y, z)) return MAT_AIR;
    return this.voxels[vIndex(x, y, z)];
  }

  set(x, y, z, mat) {
    if (!inGrid(x, y, z)) return;
    this.voxels[vIndex(x, y, z)] = mat;
  }

  isSolid(x, y, z) {
    return this.get(x, y, z) !== MAT_AIR;
  }

  fillBox(x0, x1, y0, y1, z0, z1, mat) {
    for (let y = y0; y <= y1; y += 1) {
      for (let z = z0; z <= z1; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          this.set(x, y, z, mat);
        }
      }
    }
  }

  fillCol(x, z, topGy, topMat, bodyMat = MAT_STONE, deepMat = MAT_STONE_DARK) {
    for (let y = 0; y <= topGy && y < GY; y += 1) {
      if (y === topGy) this.set(x, y, z, topMat);
      else if (y >= topGy - 1) this.set(x, y, z, bodyMat);
      else this.set(x, y, z, deepMat);
    }
  }

  getTopY(gx, gz) {
    const cx = clamp(gx, 0, GX - 1);
    const cz = clamp(gz, 0, GZ - 1);
    for (let y = GY - 1; y >= 0; y -= 1) {
      if (this.voxels[vIndex(cx, y, cz)] !== MAT_AIR) {
        return OY + y + 1;
      }
    }
    return OY + 0.15; // exposed dark abyssal floor (-6.85m)
  }

  getFloorYAtWorld(wx, wz) {
    const gx = Math.floor(wx - OX);
    const gz = Math.floor(wz - OZ);
    return this.getTopY(gx, gz);
  }

  buildInitialLayout() {
    this.voxels.fill(MAT_AIR);
    this.gateClosed = false;

    // 1. Base lagoon bathymetry (gz = 11..21)
    for (let z = 0; z < GZ; z += 1) {
      for (let x = 0; x < GX; x += 1) {
        if (z < 11) {
          // Back hillside / cliff base
          let h = 11;
          if (x <= 5 || x >= 18) h = 12 + (z < 4 ? 2 : z < 7 ? 1 : 0);
          if (x <= 3 && z <= 3) h = 14;
          if (x >= 20 && z <= 3) h = 13;
          if (z >= 7 && x <= 7) h = 10;
          if (z >= 7 && x >= 18) h = 10 - Math.max(0, z - 8);
          if (z >= 9 && x <= 5) h = 8;
          if (z >= 9 && x >= 19) h = 8;
          const topMat = h >= 12 ? (hash3(x, h, z) > 0.25 ? MAT_GRASS : MAT_STONE_MOSS)
            : (hash3(x, h, z) > 0.4 ? MAT_STONE_MOSS : MAT_GRASS);
          this.fillCol(x, z, h, topMat);
        } else if (z < CUTAWAY_GZ) {
          // Open cove lagoon: 0m beach -> -1.2m reef -> -4.2m mid -> -6.8m trench
          let topGy = 2; // y = -4 (mid water)
          let topMat = MAT_SAND_DEEP;

          // Left shallow sandy beach
          if (x <= 1) {
            topGy = z < 16 ? 8 : 7;
            topMat = z < 14 ? MAT_GRASS : MAT_SAND;
          } else if (x <= 3 && z <= 19) {
            topGy = 6; // y = 0 shoreline rim
            topMat = MAT_SAND;
          } else if (x <= 5 && z <= 18) {
            topGy = 5; // y = -1 shallow crystal shelf
            topMat = MAT_SAND;
          } else if (x === 6 && z <= 17) {
            topGy = 4; // y = -2 transition
            topMat = MAT_SAND;
          }

          // Right shallow reef shelf
          if (x >= 22) {
            topGy = z < 16 ? 8 : 7;
            topMat = z < 15 ? MAT_STONE_MOSS : MAT_STONE;
          } else if (x >= 20 && z <= 18) {
            topGy = 6;
            topMat = MAT_STONE;
          } else if (x >= 17 && z <= 16) {
            topGy = 5; // y = -1.0 reef
            topMat = hash3(x, 5, z) > 0.45 ? MAT_SAND : MAT_STONE_MOSS;
          } else if (x >= 16 && z <= 17) {
            topGy = 4; // y = -2.0 reef drop
            topMat = MAT_SAND_DEEP;
          }

          // Central-front & front-right deep abyssal trench (-6.0 to -6.8m)
          const dxT = (x - 13.0) / 5.2;
          const dzT = (z - 19.0) / 3.4;
          const distT = dxT * dxT + dzT * dzT;
          if (x >= 7 && x <= 19 && z >= 15 && distT < 1.15) {
            topGy = distT < 0.58 ? -1 : 0; // -1 leaves gy=0 empty exposing -6.85m plinth!
            topMat = MAT_ABYSS;
          } else if (x >= 6 && x <= 19 && z >= 18) {
            topGy = Math.min(topGy, 1); // y = -5 step
            topMat = MAT_ABYSS;
          }

          if (topGy >= 0) {
            this.fillCol(x, z, topGy, topMat, topMat === MAT_SAND ? MAT_SAND : MAT_STONE_DARK);
          }
        } else {
          // Removable front retaining wall (gz = 22..23)
          const isRim = z === CUTAWAY_GZ;
          let h = isRim ? 6 : 6;
          if (x <= 3 || x >= 20) h = 7;
          else if (x >= 8 && x <= 15 && z === CUTAWAY_GZ + 1) h = 6;
          this.fillCol(x, z, h, x >= 4 && x <= 19 ? MAT_STONE : MAT_STONE_MOSS);
        }
      }
    }

    // 2. Carve Upper Spring Plateau (gx = 8..15, gz = 1..6)
    this.fillBox(8, 15, 0, 10, 1, 6, MAT_STONE_DARK);
    this.fillBox(8, 15, 11, 15, 1, 6, MAT_AIR);
    // Stone rim around upper basin (gy = 11..12, y = 4..6)
    this.fillBox(8, 15, 11, 12, 1, 1, MAT_CARVED);
    this.fillBox(8, 8, 11, 12, 1, 6, MAT_CARVED);
    this.fillBox(15, 15, 11, 12, 1, 6, MAT_CARVED);
    this.fillBox(8, 15, 11, 11, 6, 6, MAT_CARVED);
    this.fillBox(8, 10, 12, 12, 6, 6, MAT_CARVED);
    this.fillBox(13, 15, 12, 12, 6, 6, MAT_CARVED);
    // Upper floor (gy = 10, top y = 4.0)
    this.fillBox(9, 14, 10, 10, 2, 5, MAT_CARVED);
    // Center aqueduct spillway notch (gx = 11..12, gz = 6, open at gy = 11!)
    this.fillBox(11, 12, 11, 12, 6, 6, MAT_AIR);
    this.fillBox(11, 12, 10, 10, 6, 6, MAT_CARVED);
    // Ornate spring fountain head (gx = 11..12, gz = 1, gy = 13..14)
    this.fillBox(10, 13, 13, 13, 1, 1, MAT_CARVED);
    this.fillBox(11, 12, 14, 14, 1, 1, MAT_CARVED);
    this.fillBox(11, 12, 12, 12, 2, 2, MAT_AIR); // water spout clearance
    // Clear air above upper plateau edges for crisp silhouette
    this.fillBox(7, 7, 13, 15, 2, 6, MAT_AIR);
    this.fillBox(16, 16, 13, 15, 2, 6, MAT_AIR);

    // 3. Carve Mid-Tier Dam Basin (gx = 8..15, gz = 7..10) & Campfire Terrace (gx = 16..18, gz = 7..10)
    this.fillBox(8, 18, 0, 8, 7, 10, MAT_STONE_DARK);
    this.fillBox(8, 18, 9, 15, 7, 10, MAT_AIR);
    // Basin floor (gy = 8, top y = 2.0)
    this.fillBox(9, 14, 8, 8, 7, 9, MAT_CARVED);
    // Left wall (gy = 9..10)
    this.fillBox(8, 8, 9, 10, 7, 10, MAT_CARVED);
    // Front retaining wall (gy = 9..10) with center sluice notch (gx = 11..12, gz = 10)
    this.fillBox(9, 14, 9, 10, 10, 10, MAT_CARVED);
    this.fillBox(11, 12, 9, 10, 10, 10, MAT_AIR);
    this.fillBox(11, 12, 8, 8, 10, 10, MAT_CARVED);
    // Right divider wall (gx = 15): gy = 9..10 except gz = 8 is ONLY gy = 9 (lowest overflow lip to campfire!)
    this.fillBox(15, 15, 9, 10, 7, 10, MAT_CARVED);
    this.set(15, 10, 8, MAT_AIR); // overflow weir directly onto campfire at (16, 9, 8)
    // Campfire stone terrace (gx = 16..18, gz = 7..10, floor gy = 8 top y = 2.0)
    this.fillBox(16, 17, 8, 8, 7, 9, MAT_CARVED);
    this.set(18, 9, 7, MAT_STONE_MOSS);
    this.set(18, 9, 8, MAT_STONE_MOSS);

    // 4. Stepped stone stairway descending into the left shallow beach
    this.set(2, 8, 14, MAT_CARVED);
    this.set(2, 8, 15, MAT_CARVED);
    this.set(3, 7, 14, MAT_CARVED);
    this.set(3, 7, 15, MAT_CARVED);
    this.set(4, 6, 14, MAT_CARVED);
    this.set(4, 6, 15, MAT_CARVED);
    this.set(5, 5, 14, MAT_CARVED);
    this.set(5, 5, 15, MAT_CARVED);

    // 5. Ensure front cliff face below mid spillway drops straight down to lagoon
    this.fillBox(9, 14, 3, 7, 11, 11, MAT_AIR);
  }

  setGateClosed(closed) {
    this.gateClosed = Boolean(closed);
    for (let i = 0; i < GATE_CELLS.length; i += 1) {
      const [x, y, z] = GATE_CELLS[i];
      this.set(x, y, z, this.gateClosed ? MAT_GATE : MAT_AIR);
    }
  }

  /** Build face-culled BufferGeometry for either main body (isFrontWall=false) or cutaway wall (true). */
  buildGeometry(isFrontWall) {
    const positions = [];
    const normals = [];
    const colors = [];
    const indices = [];
    const tmpCol = new THREE.Color();

    const zStart = isFrontWall ? CUTAWAY_GZ : 0;
    const zEnd = isFrontWall ? GZ - 1 : CUTAWAY_GZ - 1;

    for (let y = 0; y < GY; y += 1) {
      for (let z = zStart; z <= zEnd; z += 1) {
        for (let x = 0; x < GX; x += 1) {
          const mat = this.voxels[vIndex(x, y, z)];
          if (mat === MAT_AIR) continue;
          const palette = VOXEL_COLORS[mat] || VOXEL_COLORS[MAT_STONE];
          const h = hash3(x, y, z);
          tmpCol.setHex(palette[Math.floor(h * palette.length) % palette.length]);

          for (let f = 0; f < 6; f += 1) {
            const face = FACES[f];
            const nx = x + face.dir[0];
            const ny = y + face.dir[1];
            const nz = z + face.dir[2];

            // Keep cutaway seam face between main body and front wall visible when cutaway hides front wall!
            const crossesCutaway = (!isFrontWall && nz === CUTAWAY_GZ) || (isFrontWall && nz === CUTAWAY_GZ - 1);
            if (!crossesCutaway && inGrid(nx, ny, nz) && this.voxels[vIndex(nx, ny, nz)] !== MAT_AIR) {
              continue;
            }
            if (ny < 0) continue; // bottom hidden against plinth

            const base = positions.length / 3;
            const aos = [];
            for (let c = 0; c < 4; c += 1) {
              const corner = face.corners[c];
              positions.push(OX + x + corner.pos[0], OY + y + corner.pos[1], OZ + z + corner.pos[2]);
              normals.push(face.dir[0], face.dir[1], face.dir[2]);

              const [s1, s2, cn] = corner.ao;
              const b1 = this.isSolid(x + s1[0], y + s1[1], z + s1[2]) ? 1 : 0;
              const b2 = this.isSolid(x + s2[0], y + s2[1], z + s2[2]) ? 1 : 0;
              const bc = this.isSolid(x + cn[0], y + cn[1], z + cn[2]) ? 1 : 0;
              const occ = (b1 && b2) ? 0 : 3 - (b1 + b2 + bc);
              const ao = AO_CURVE[occ];
              aos.push(ao);

              // Subtle directional tint for crisp micro-voxel readability
              const shade = face.dir[1] > 0 ? 1.03 : face.dir[1] < 0 ? 0.72 : (face.dir[0] !== 0 ? 0.90 : 0.95);
              colors.push(tmpCol.r * ao * shade, tmpCol.g * ao * shade, tmpCol.b * ao * shade);
            }

            // Flip quad diagonal to eliminate AO interpolation anisotropy
            if (aos[0] + aos[2] > aos[1] + aos[3]) {
              indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
            } else {
              indices.push(base + 1, base + 2, base + 3, base + 1, base + 3, base);
            }
          }
        }
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    geo.computeBoundingSphere();
    return geo;
  }
}

/* ============================================================================
 * 3D VOXEL CELLULAR AUTOMATA FLUID (24x16x24) + FACE-CULLED MESHER
 * ========================================================================== */

class VoxelFluidSim {
  constructor(terrain) {
    this.terrain = terrain;
    const len = GX * GY * GZ;
    this.mass = new Float32Array(len);
    this.delta = new Float32Array(len);
    this.flow = new Float32Array(len);

    // Column wetness map (R = wetness 0..1, G = max wet Y normalized)
    this.wetVal = new Float32Array(GX * GZ);
    this.wetMaxY = new Float32Array(GX * GZ).fill(OY - 2);
    this.wetBytes = new Uint8Array(GX * GZ * 4);
    this.wetTexture = new THREE.DataTexture(this.wetBytes, GX, GZ, THREE.RGBAFormat);
    this.wetTexture.minFilter = THREE.LinearFilter;
    this.wetTexture.magFilter = THREE.LinearFilter;
    this.wetTexture.needsUpdate = true;

    // Outflow tracker per X column when water drains from upper/mid watershed into lagoon (Scheme C coupling)
    this.spillByX = new Float32Array(GX);
    this.smoothSpill = new Float32Array(GX);
    this.totalSpill = 0;

    // Dynamic reusable geometry buffers
    const maxQuads = 16000;
    this.posArr = new Float32Array(maxQuads * 4 * 3);
    this.normArr = new Float32Array(maxQuads * 4 * 3);
    this.metaArr = new Float32Array(maxQuads * 4 * 4); // (depth, flowSpeed, isTop, foam)
    this.flowVecArr = new Float32Array(maxQuads * 4 * 2); // (vx, vz) surface flow vector
    this.idxArr = new Uint32Array(maxQuads * 6);
    this.geometry = new THREE.BufferGeometry();
    this.posAttr = new THREE.BufferAttribute(this.posArr, 3);
    this.normAttr = new THREE.BufferAttribute(this.normArr, 3);
    this.metaAttr = new THREE.BufferAttribute(this.metaArr, 4);
    this.flowVecAttr = new THREE.BufferAttribute(this.flowVecArr, 2);
    this.posAttr.setUsage(THREE.DynamicDrawUsage);
    this.normAttr.setUsage(THREE.DynamicDrawUsage);
    this.metaAttr.setUsage(THREE.DynamicDrawUsage);
    this.flowVecAttr.setUsage(THREE.DynamicDrawUsage);
    this.geometry.setAttribute('position', this.posAttr);
    this.geometry.setAttribute('normal', this.normAttr);
    this.geometry.setAttribute('aWaterMeta', this.metaAttr);
    this.geometry.setAttribute('aFlowVec', this.flowVecAttr);
    this.geometry.setIndex(new THREE.BufferAttribute(this.idxArr, 1));
    this.geometry.setDrawRange(0, 0);

    this.maxQuads = maxQuads;
    this._accum = 0;
    this.smoothUpperSpill = 0;
    this.smoothMidSpill = 0;
    this.upperWaterY = 4.58;
    this.midWaterY = 2.48;
    this.upperLipY = 4.28;
    this.midLipY = 2.26;
    this.upperAmt = 1.0;
    this.midAmt = 1.0;
    this.suppressedChute = new Uint8Array(GX * GY * GZ);
    this.suppressedLipMask = new Uint8Array(GX * GY * GZ);
    this.detectedRibbons = [];
  }

  clearAll() {
    this.mass.fill(0);
    this.delta.fill(0);
    this.flow.fill(0);
    this.spillByX.fill(0);
    this.smoothSpill.fill(0);
    this.totalSpill = 0;
    this.smoothUpperSpill = 0;
    this.smoothMidSpill = 0;
  }

  drainUpper() {
    for (let y = 7; y < GY; y += 1) {
      for (let z = 0; z < 11; z += 1) {
        for (let x = 0; x < GX; x += 1) {
          this.mass[vIndex(x, y, z)] = 0;
        }
      }
    }
  }

  seedUpperPools() {
    // Upper spring basin
    for (let z = 2; z <= 5; z += 1) {
      for (let x = 9; x <= 14; x += 1) {
        const idx = vIndex(x, 11, z);
        if (!this.terrain.voxels[idx]) this.mass[idx] = 0.72;
      }
    }
    // Mid dam basin
    for (let z = 7; z <= 9; z += 1) {
      for (let x = 9; x <= 14; x += 1) {
        const idx = vIndex(x, 9, z);
        if (!this.terrain.voxels[idx]) this.mass[idx] = 0.58;
      }
    }
      // Wetness hint hugging initial basin waterlines
    for (let z = 2; z <= 10; z += 1) {
      for (let x = 9; x <= 14; x += 1) {
        const c = x + z * GX;
        this.wetVal[c] = 0.78;
        this.wetMaxY[c] = z <= 6 ? 4.65 : 2.65;
      }
    }
  }

  fillLagoonVoxel() {
    for (let y = 0; y <= 6; y += 1) {
      for (let z = 11; z < CUTAWAY_GZ; z += 1) {
        for (let x = 1; x < GX - 1; x += 1) {
          const idx = vIndex(x, y, z);
          if (!this.terrain.voxels[idx]) {
            this.mass[idx] = y === 6 ? 0.82 : 1.0;
          }
        }
      }
    }
  }

  clearLagoonVoxel() {
    for (let y = 0; y <= 6; y += 1) {
      for (let z = 11; z < GZ; z += 1) {
        for (let x = 0; x < GX; x += 1) {
          this.mass[vIndex(x, y, z)] = 0;
        }
      }
    }
  }

  pourAt(gx, gy, gz, amount = 4.2) {
    const offsets = [
      [0, 0, 0, 0.45],
      [1, 0, 0, 0.14],
      [-1, 0, 0, 0.14],
      [0, 0, 1, 0.14],
      [0, 0, -1, 0.13],
      [0, 1, 0, 0.25],
    ];
    for (let i = 0; i < offsets.length; i += 1) {
      const [dx, dy, dz, w] = offsets[i];
      const x = gx + dx;
      const y = gy + dy;
      const z = gz + dz;
      if (!inGrid(x, y, z) || z >= CUTAWAY_GZ) continue;
      const idx = vIndex(x, y, z);
      if (this.terrain.voxels[idx] === MAT_AIR) {
        this.mass[idx] = Math.min(1.0, this.mass[idx] + amount * w);
      }
    }
  }

  isSolidBarrier(x, y, z) {
    if (x < 0 || x >= GX || z < 0 || z >= CUTAWAY_GZ || y < 0) return true;
    if (y >= GY) return false;
    return this.terrain.voxels[vIndex(x, y, z)] !== MAT_AIR;
  }

  step(dt, hybridMode, freezeAmt = 0.0, springOn = true) {
    if (freezeAmt > 0.85) {
      this.totalSpill *= 0.85;
      for (let x = 0; x < GX; x += 1) this.smoothSpill[x] *= 0.85;
      return;
    }

    const fixed = 1 / 45;
    this._accum = Math.min(this._accum + dt, 0.09);
    const { mass, delta, flow } = this;
    const minY = hybridMode ? 7 : 0;

    while (this._accum >= fixed) {
      this._accum -= fixed;
      delta.fill(0);
      this.spillByX.fill(0);

      // Continuous spring fountain emitter
      if (springOn) {
        const rate = 0.095 * (1.0 - freezeAmt);
        for (let sx = 11; sx <= 12; sx += 1) {
          const idx = vIndex(sx, 11, 2);
          if (this.terrain.voxels[idx] === MAT_AIR) {
            mass[idx] = Math.min(1.0, mass[idx] + rate);
          }
        }
      }

      // Main CA pass (mass-conserving)
      for (let y = minY; y < GY; y += 1) {
        for (let z = 0; z < CUTAWAY_GZ; z += 1) {
          for (let x = 0; x < GX; x += 1) {
            const idx = vIndex(x, y, z);
            if (this.terrain.voxels[idx] !== MAT_AIR) {
              mass[idx] = 0;
              flow[idx] = 0;
              continue;
            }
            let m = mass[idx];
            flow[idx] *= 0.82;
            if (m < 0.001) continue;

            // In hybrid mode, drain water once it drops into the lagoon plane (y === 7 && z >= 11)
            if (hybridMode && y === 7 && z >= 11) {
              const drain = m * 0.52;
              delta[idx] -= drain;
              this.spillByX[x] += drain;
              flow[idx] = Math.min(1.0, flow[idx] + drain * 4.0);
              continue;
            }

            let outTotal = 0;

            // 1. Fall vertically downward
            if (y > 0 && !this.isSolidBarrier(x, y - 1, z)) {
              const bIdx = vIndex(x, y - 1, z);
              const space = hybridMode && y === 7 && z >= 11 ? 1.0 : Math.max(0, 1.0 - mass[bIdx]);
              if (space > 0.0005) {
                const drop = Math.min(m, space, 0.78);
                delta[idx] -= drop;
                if (hybridMode && y === 7) {
                  this.spillByX[x] += drop;
                } else {
                  delta[bIdx] += drop;
                  flow[bIdx] = Math.min(1.0, flow[bIdx] + drop * 2.4);
                }
                m -= drop;
                outTotal += drop;
              }
            }

            if (m < 0.002) {
              flow[idx] = Math.min(1.0, flow[idx] + outTotal * 2.2);
              continue;
            }

            // 2. Horizontal 4-neighbor equalization
            let sumDiff = 0;
            const d0 = !this.isSolidBarrier(x + 1, y, z) ? Math.max(0, m - mass[vIndex(x + 1, y, z)]) : 0;
            const d1 = !this.isSolidBarrier(x - 1, y, z) ? Math.max(0, m - mass[vIndex(x - 1, y, z)]) : 0;
            const d2 = !this.isSolidBarrier(x, y, z + 1) ? Math.max(0, m - mass[vIndex(x, y, z + 1)]) : 0;
            const d3 = !this.isSolidBarrier(x, y, z - 1) ? Math.max(0, m - mass[vIndex(x, y, z - 1)]) : 0;
            sumDiff = d0 + d1 + d2 + d3;

            if (sumDiff > 0.004) {
              const spread = Math.min(m * 0.62, sumDiff * 0.24);
              const scale = spread / sumDiff;
              if (d0 > 0) delta[vIndex(x + 1, y, z)] += d0 * scale;
              if (d1 > 0) delta[vIndex(x - 1, y, z)] += d1 * scale;
              if (d2 > 0) delta[vIndex(x, y, z + 1)] += d2 * scale;
              if (d3 > 0) delta[vIndex(x, y, z - 1)] += d3 * scale;
              delta[idx] -= spread;
              outTotal += spread;
            }

            flow[idx] = Math.min(1.0, flow[idx] + outTotal * 3.1);
          }
        }
      }

      // Apply delta safely & clamp
      for (let i = 0; i < mass.length; i += 1) {
        if (this.terrain.voxels[i] !== MAT_AIR) {
          mass[i] = 0;
        } else {
          let nm = mass[i] + delta[i];
          if (nm < 0.0004) nm = 0;
          else if (nm > 1.0) nm = 1.0;
          mass[i] = nm;
        }
      }

      // In Scheme B, gently balance lagoon surface right around gy = 6 so overflow stays tidy
      if (!hybridMode) {
        for (let z = 12; z < CUTAWAY_GZ; z += 1) {
          for (let x = 2; x < GX - 2; x += 1) {
            const topIdx = vIndex(x, 7, z);
            if (mass[topIdx] > 0.35) {
              mass[topIdx] *= 0.96;
            }
          }
        }
      }
    }

    // Smooth spill outflow metrics for waterfall & ripple coupling
    let sum = 0;
    for (let x = 0; x < GX; x += 1) {
      this.smoothSpill[x] = lerp(this.smoothSpill[x], this.spillByX[x], 0.14);
      sum += this.smoothSpill[x];
    }
    this.totalSpill = lerp(this.totalSpill, sum, 0.12);

    // Track live upper/mid basin levels & notch discharge for seamless waterfall coupling
    let upMassSum = 0;
    for (let z = 2; z <= 5; z += 1) {
      for (let x = 9; x <= 14; x += 1) {
        upMassSum += mass[vIndex(x, 11, z)] + mass[vIndex(x, 12, z)];
      }
    }
    let midMassSum = 0;
    for (let z = 7; z <= 9; z += 1) {
      for (let x = 9; x <= 14; x += 1) {
        midMassSum += mass[vIndex(x, 9, z)] + mass[vIndex(x, 10, z)];
      }
    }
    const upAvg = upMassSum / 24;
    const midAvg = midMassSum / 18;
    const upNotch = (mass[vIndex(11, 11, 6)] + mass[vIndex(12, 11, 6)]) * 0.5;
    const upNotchFlow = (flow[vIndex(11, 11, 6)] + flow[vIndex(12, 11, 6)]) * 0.5;
    const midNotch = (mass[vIndex(11, 9, 10)] + mass[vIndex(12, 9, 10)]) * 0.5;
    const midNotchFlow = (flow[vIndex(11, 9, 10)] + flow[vIndex(12, 9, 10)]) * 0.5;
    const upBlocked = this.terrain.isSolid(11, 11, 6) && this.terrain.isSolid(12, 11, 6);
    const midBlocked = this.terrain.isSolid(11, 9, 10) && this.terrain.isSolid(12, 9, 10);
    const upSpillRaw = upBlocked ? 0 : clamp(upNotch * 2.2 + upNotchFlow * 0.9, 0, 1.4);
    const midSpillRaw = midBlocked ? 0 : clamp(midNotch * 2.2 + midNotchFlow * 0.9 + sum * 2.8, 0, 1.4);
    this.smoothUpperSpill = lerp(this.smoothUpperSpill, upSpillRaw, 0.14);
    this.smoothMidSpill = lerp(this.smoothMidSpill, midSpillRaw, 0.14);
    this.upperAmt = lerp(this.upperAmt, clamp(upAvg * 2.1, 0, 1), 0.16);
    this.midAmt = lerp(this.midAmt, clamp(midAvg * 2.1, 0, 1), 0.16);
    this.upperWaterY = lerp(this.upperWaterY, 4.0 + clamp(upAvg, 0.08, 1.15), 0.16);
    this.midWaterY = lerp(this.midWaterY, 2.0 + clamp(midAvg, 0.08, 1.15), 0.16);
    this.upperLipY = lerp(this.upperLipY, 4.0 + clamp(upNotch, 0.08, 0.65), 0.16);
    this.midLipY = lerp(this.midLipY, 2.0 + clamp(midNotch, 0.08, 0.65), 0.16);

    // Update dynamic stone wetness field
    this._updateWetness(dt);
  }

  _updateWetness(dt) {
    const { wetVal, wetMaxY, wetBytes, mass } = this;
    const evap = dt * 0.055;
    for (let i = 0; i < wetVal.length; i += 1) {
      wetVal[i] = Math.max(0, wetVal[i] - evap);
    }

    const touch = (gx, gz, wy) => {
      if (gx < 0 || gx >= GX || gz < 0 || gz >= GZ) return;
      const c = gx + gz * GX;
      wetVal[c] = Math.min(1.0, wetVal[c] + dt * 2.8);
      if (wy > wetMaxY[c]) wetMaxY[c] = wy;
    };

    for (let y = 7; y < GY; y += 1) {
      for (let z = 0; z < CUTAWAY_GZ; z += 1) {
        for (let x = 0; x < GX; x += 1) {
          const m = mass[vIndex(x, y, z)];
          if (m > 0.05) {
            const wy = OY + y + clamp(m, 0.12, 0.95) + 0.06;
            touch(x, z, wy);
            touch(x + 1, z, wy - 0.10);
            touch(x - 1, z, wy - 0.10);
            touch(x, z + 1, wy - 0.10);
            touch(x, z - 1, wy - 0.10);
          }
        }
      }
    }

    for (let i = 0; i < wetVal.length; i += 1) {
      const o = i * 4;
      wetBytes[o] = clamp(Math.round(wetVal[i] * 255), 0, 255);
      wetBytes[o + 1] = clamp(Math.round(((wetMaxY[i] - OY) / GY) * 255), 0, 255);
      wetBytes[o + 2] = 0;
      wetBytes[o + 3] = 255;
      if (wetVal[i] <= 0.01) wetMaxY[i] = OY - 2;
    }
    this.wetTexture.needsUpdate = true;
  }

  sampleWaterSurfaceY(wx, wz) {
    const gx = clamp(Math.floor(wx - OX), 0, GX - 1);
    const gz = clamp(Math.floor(wz - OZ), 0, CUTAWAY_GZ - 1);
    for (let y = GY - 1; y >= 0; y -= 1) {
      const m = this.mass[vIndex(gx, y, gz)];
      if (m > 0.04) {
        return OY + y + clamp(m, 0.08, 1.0);
      }
    }
    return OY - 5.0;
  }

  getFireWaterContact() {
    const { gx, gy, gz } = FIRE_CELL;
    let m = this.mass[vIndex(gx, gy, gz)];
    m = Math.max(m, this.mass[vIndex(gx - 1, gy, gz)] * 0.7);
    m = Math.max(m, this.mass[vIndex(gx, gy, gz - 1)] * 0.7);
    m = Math.max(m, this.mass[vIndex(gx, gy, gz + 1)] * 0.7);
    m = Math.max(m, this.mass[vIndex(gx, gy + 1, gz)] * 0.9);
    return m;
  }

  /** Sample true landing elevation (terrain top, pool water surface, or lagoon plane) below (gx, startGy, gz). */
  sampleLandingY(gx, startGy, gz, hybridMode) {
    if (gx < 0 || gx >= GX || gz < 0 || gz >= CUTAWAY_GZ) return OY;
    const minScan = hybridMode ? 7 : 0;
    for (let y = startGy; y >= minScan; y -= 1) {
      if (this.terrain.isSolid(gx, y, gz)) {
        return OY + y + 1.0;
      }
      const m = this.mass[vIndex(gx, y, gz)];
      // Stop at a supported pooled water surface (not mid-air falling cells)
      if (m > 0.12 && (y === 0 || this.terrain.isSolid(gx, y - 1, gz) || this.mass[vIndex(gx, y - 1, gz)] > 0.88)) {
        return OY + y + clamp(m, 0.12, 1.0);
      }
    }
    if (hybridMode && gz >= 11) {
      return Math.max(LAGOON_Y, this.terrain.getTopY(gx, gz));
    }
    return this.terrain.getTopY(gx, gz);
  }

  /**
   * Real-time spill-edge detector across the entire 3D voxel fluid grid.
   * Finds every supported surface water cell pouring over an open ledge,
   * computes weir discharge Q & exit speed v0, and merges adjacent cells into
   * continuous dynamic waterfall ribbons (zero hardcoded coordinates).
   */
  detectSpillRibbons(hybridMode, freezeAmt = 0.0) {
    this.suppressedChute.fill(0);
    this.suppressedLipMask.fill(0);
    this.detectedRibbons.length = 0;
    if (!hybridMode) return this.detectedRibbons;

    const { mass, flow, terrain } = this;
    const minY = 7;
    const g = 9.8;
    // (dx, dz, lipBit)
    const dirs = [
      [1, 0, 1],
      [-1, 0, 2],
      [0, 1, 4],
      [0, -1, 8],
    ];
    const groups = new Map();

    for (let y = minY; y < GY - 1; y += 1) {
      const yFloor = OY + y;
      for (let z = 0; z < CUTAWAY_GZ; z += 1) {
        for (let x = 0; x < GX; x += 1) {
          const idx = vIndex(x, y, z);
          if (terrain.voxels[idx] !== MAT_AIR) continue;
          const m = mass[idx];
          if (m < 0.022) continue;
          // Only surface cells supported from below (prevents ghost cascades off mid-air droplets)
          const aboveM = mass[vIndex(x, y + 1, z)];
          if (aboveM > 0.025) continue;
          const supported = terrain.isSolid(x, y - 1, z) || mass[vIndex(x, y - 1, z)] > 0.85;
          if (!supported) continue;

          const hHead = clamp(m, 0.04, 1.0);
          const yLipTop = yFloor + hHead;

          for (let d = 0; d < 4; d += 1) {
            const [dx, dz, bit] = dirs[d];
            const nx = x + dx;
            const nz = z + dz;
            if (this.isSolidBarrier(nx, y, nz)) continue;
            if (this.isSolidBarrier(nx, y - 1, nz)) continue;

            const yLand = this.sampleLandingY(nx, y - 1, nz, true);
            if (yLipTop - yLand < 0.48) continue;

            const spanCoord = dx === 0 ? x : z;
            const perpCoord = dx === 0 ? z : x;
            const gKey = `${y}:${dx}:${dz}:${perpCoord}`;
            let arr = groups.get(gKey);
            if (!arr) {
              arr = [];
              groups.set(gKey, arr);
            }
            arr.push({ x, y, z, spanCoord, m: hHead, fl: flow[idx], yLand, bit, nx, nz });
          }
        }
      }
    }

    groups.forEach((cells, gKey) => {
      cells.sort((a, b) => a.spanCoord - b.spanCoord);
      let start = 0;
      while (start < cells.length) {
        let end = start;
        while (end + 1 < cells.length && cells[end + 1].spanCoord === cells[end].spanCoord + 1) {
          end += 1;
        }
        const run = cells.slice(start, end + 1);
        start = end + 1;

        const first = run[0];
        const dx = first.nx - first.x;
        const dz = first.nz - first.z;
        const y = first.y;
        const yFloor = OY + y;
        let sumHead = 0;
        let sumFlow = 0;
        let sumLand = 0;
        for (let i = 0; i < run.length; i += 1) {
          sumHead += run[i].m;
          sumFlow += run[i].fl;
          sumLand += run[i].yLand;
        }
        const count = run.length;
        const avgHead = sumHead / count;
        const avgFlow = sumFlow / count;
        // Require either meaningful hydraulic head or live downward spill mass in adjacent cell
        const nMass = mass[vIndex(first.nx, Math.max(0, y - 1), first.nz)] + mass[vIndex(first.nx, y, first.nz)];
        const qWeir = 0.544 * Math.sqrt(g) * Math.pow(avgHead, 1.5);
        const qNorm = clamp(qWeir * 2.6 + avgFlow * 0.45 + nMass * 0.35, 0.0, 1.5);
        if (qNorm < 0.045) continue;

        const v0 = clamp(Math.sqrt(g * Math.max(0.08, avgHead)) * 0.88 + avgFlow * 0.35, 0.92, 2.05) * (1.0 - freezeAmt * 0.35);
        const thick0 = clamp(avgHead * 0.74 + 0.09, 0.14, 0.44);
        const yLandAvg = sumLand / count;

        // World coordinates of weir lip edge center & intake start (0.72m inside the lip cell)
        const spanMin = run[0].spanCoord;
        const spanMax = run[count - 1].spanCoord + 1;
        const spanCenter = (spanMin + spanMax) * 0.5;
        const perpLip = (dx === 0 ? first.z : first.x) + (dx + dz > 0 ? 1 : 0);
        const lipX = dx === 0 ? OX + spanCenter : OX + perpLip;
        const lipZ = dx === 0 ? OZ + perpLip : OZ + spanCenter;

        // Compute true ballistic landing coordinate against downstream terrain/water surface
        const vy0 = 0.58;
        const yLipC = yFloor + thick0 * 0.5 + 0.01;
        const dropEst = Math.max(0.45, yLipC - yLandAvg);
        const tEst = (-vy0 + Math.sqrt(vy0 * vy0 + 2 * g * dropEst)) / g;
        const landWorldX = lipX + dx * v0 * tEst;
        const landWorldZ = lipZ + dz * v0 * tEst;
        const landGx = clamp(Math.floor(landWorldX - OX), 0, GX - 1);
        const landGz = clamp(Math.floor(landWorldZ - OZ), 0, CUTAWAY_GZ - 1);
        const yLand = this.sampleLandingY(landGx, y - 1, landGz, true);
        if (yLipC - yLand < 0.38) continue;

        const isLagoon = landGz >= 11 && Math.abs(yLand - LAGOON_Y) < 0.65;
        const isMidPool = landGx >= 9 && landGx <= 14 && landGz >= 7 && landGz <= 9 && yLand > 2.02 && yLand < 3.4;
        const yLandSmoothed = isMidPool ? this.midWaterY : (isLagoon ? LAGOON_Y : yLand);

        // Suppress falling chunky voxel column & flat weir lip face for every cell owned by this ribbon
        const landGyStop = Math.max(minY, Math.floor(yLandSmoothed - OY) + (isMidPool ? 1 : 0));
        for (let i = 0; i < run.length; i += 1) {
          const c = run[i];
          this.suppressedLipMask[vIndex(c.x, c.y, c.z)] |= c.bit;
          for (let yd = y; yd >= landGyStop; yd -= 1) {
            if (terrain.isSolid(c.nx, yd, c.nz)) break;
            // Keep pooled water cell at the target pool surface visible
            if (yd === Math.floor(yLandSmoothed - OY) && (terrain.isSolid(c.nx, yd - 1, c.nz) || isMidPool)) break;
            this.suppressedChute[vIndex(c.nx, yd, c.nz)] = 1;
          }
        }

        const tLand = (-vy0 + Math.sqrt(vy0 * vy0 + 2 * g * Math.max(0.35, yLipC - yLandSmoothed))) / g;
        this.detectedRibbons.push({
          planeKey: gKey,
          spanMin,
          spanMax,
          width: count - 0.02,
          dx,
          dz,
          lipX,
          lipZ,
          yFloor,
          yLand: yLandSmoothed,
          yBottom: yLandSmoothed - 0.24,
          v0,
          thick0,
          qNorm,
          impactSpeed: Math.hypot(v0, vy0 + g * tLand),
          landX: lipX + dx * v0 * tLand,
          landZ: lipZ + dz * v0 * tLand,
          isLagoon,
          isWaterLanding: isLagoon || isMidPool || yLandSmoothed > this.terrain.getTopY(landGx, landGz) + 0.08,
        });
      }
    });

    return this.detectedRibbons;
  }

  rebuildMesh(hybridMode, cutaway) {
    const { mass, flow, posArr, normArr, metaArr, flowVecArr, idxArr, maxQuads } = this;
    const minY = hybridMode ? 7 : 0;
    let q = 0;

    const pushQuad = (
      x0, y0, z0,
      x1, y1, z1,
      x2, y2, z2,
      x3, y3, z3,
      nx, ny, nz,
      depth, fl, isTop, foam,
      fx = 0, fz = 0
    ) => {
      if (q >= maxQuads) return;
      const vb = q * 4;
      const p = vb * 3;
      posArr[p] = x0; posArr[p + 1] = y0; posArr[p + 2] = z0;
      posArr[p + 3] = x1; posArr[p + 4] = y1; posArr[p + 5] = z1;
      posArr[p + 6] = x2; posArr[p + 7] = y2; posArr[p + 8] = z2;
      posArr[p + 9] = x3; posArr[p + 10] = y3; posArr[p + 11] = z3;

      normArr[p] = nx; normArr[p + 1] = ny; normArr[p + 2] = nz;
      normArr[p + 3] = nx; normArr[p + 4] = ny; normArr[p + 5] = nz;
      normArr[p + 6] = nx; normArr[p + 7] = ny; normArr[p + 8] = nz;
      normArr[p + 9] = nx; normArr[p + 10] = ny; normArr[p + 11] = nz;

      const mv = vb * 4;
      const fv = vb * 2;
      for (let k = 0; k < 4; k += 1) {
        metaArr[mv + k * 4] = depth;
        metaArr[mv + k * 4 + 1] = fl;
        metaArr[mv + k * 4 + 2] = isTop;
        metaArr[mv + k * 4 + 3] = foam;
        flowVecArr[fv + k * 2] = fx;
        flowVecArr[fv + k * 2 + 1] = fz;
      }

      const ib = q * 6;
      idxArr[ib] = vb; idxArr[ib + 1] = vb + 1; idxArr[ib + 2] = vb + 2;
      idxArr[ib + 3] = vb; idxArr[ib + 4] = vb + 2; idxArr[ib + 5] = vb + 3;
      q += 1;
    };

    const getCellMass = (x, y, z) => {
      if (x < 0 || x >= GX || y < 0 || y >= GY || z < 0 || z >= CUTAWAY_GZ) return 0;
      return mass[vIndex(x, y, z)];
    };

    const isHybridChute = (x, y, z) => {
      if (!hybridMode) return false;
      return this.suppressedChute[vIndex(x, y, z)] !== 0;
    };

    const isHybridLipFront = (x, y, z, nx, nz) => {
      if (!hybridMode) return false;
      const mask = this.suppressedLipMask[vIndex(x, y, z)];
      if (!mask) return false;
      if (nx === 1 && (mask & 1)) return true;
      if (nx === -1 && (mask & 2)) return true;
      if (nz === 1 && (mask & 4)) return true;
      if (nz === -1 && (mask & 8)) return true;
      return false;
    };

    // Smooth corner elevation & height-level blending in hybrid optical mode (eliminates cell stair-steps!)
    const sampleCellSurfaceY = (x, y, z) => {
      if (x < 0 || x >= GX || y < 0 || y >= GY || z < 0 || z >= CUTAWAY_GZ) return null;
      if (this.terrain.isSolid(x, y, z) || isHybridChute(x, y, z)) return null;
      const m = mass[vIndex(x, y, z)];
      if (m < 0.018) return null;
      const aboveM = isHybridChute(x, y + 1, z) ? 0 : getCellMass(x, y + 1, z);
      const belowEmpty = y > 0 && !this.terrain.isSolid(x, y - 1, z) && getCellMass(x, y - 1, z) < 0.92;
      if (aboveM > 0.018 || belowEmpty) return null;
      // Dampen rapid CA ripple steps inside the two basins so upper/mid pools read as calm physical surfaces
      let hFrac = clamp(m, 0.09, 1.0);
      if (hybridMode && y === 11 && z >= 2 && z <= 6 && x >= 9 && x <= 14) {
        const target = Math.max(0.14, this.upperWaterY - 4.0);
        const pull = (z === 6 && (x === 11 || x === 12)) ? 0.52 : 0.84;
        hFrac = lerp(hFrac, target, pull);
      } else if (hybridMode && y === 9 && z >= 7 && z <= 10 && x >= 9 && x <= 14) {
        const target = Math.max(0.14, this.midWaterY - 2.0);
        const pull = (z === 10 && (x === 11 || x === 12)) ? 0.52 : 0.84;
        hFrac = lerp(hFrac, target, pull);
      }
      return OY + y + hFrac;
    };

    const sampleSmoothCornerY = (cx, y, cz, fallbackY, maxZ = 999) => {
      let sumY = 0;
      let cnt = 0;
      for (let dz = -1; dz <= 0; dz += 1) {
        for (let dx = -1; dx <= 0; dx += 1) {
          const nx = cx + dx;
          const nz = cz + dz;
          if (nz > maxZ) continue;
          const sy = sampleCellSurfaceY(nx, y, nz);
          if (sy !== null) {
            sumY += sy;
            cnt += 1;
          }
        }
      }
      return cnt > 0 ? sumY / cnt : fallbackY;
    };

    const sampleCellFlow = (x, y, z) => {
      const mL = this.isSolidBarrier(x - 1, y, z) ? mass[vIndex(x, y, z)] : getCellMass(x - 1, y, z);
      const mR = this.isSolidBarrier(x + 1, y, z) ? mass[vIndex(x, y, z)] : getCellMass(x + 1, y, z);
      const mU = this.isSolidBarrier(x, y, z - 1) ? mass[vIndex(x, y, z)] : getCellMass(x, y, z - 1);
      const mD = this.isSolidBarrier(x, y, z + 1) ? mass[vIndex(x, y, z)] : getCellMass(x, y, z + 1);
      let fx = (mL - mR) * 1.1;
      let fz = (mU - mD) * 1.1;
      // Gentle physical drift converging toward the open weir notch
      if (hybridMode && y === 11 && x >= 9 && x <= 14 && z >= 2 && z <= 6 && this.smoothUpperSpill > 0.05) {
        const dx = 11.5 - (x + 0.5);
        const dz = 6.6 - (z + 0.5);
        const inv = 1 / Math.max(0.8, Math.hypot(dx, dz));
        const pull = (0.35 + (z >= 5 ? 0.55 : 0.0)) * Math.min(1.0, this.smoothUpperSpill);
        fx += dx * inv * pull;
        fz += dz * inv * pull;
      } else if (hybridMode && y === 9 && x >= 9 && x <= 14 && z >= 7 && z <= 10 && this.smoothMidSpill > 0.05) {
        const dx = 11.5 - (x + 0.5);
        const dz = 10.6 - (z + 0.5);
        const inv = 1 / Math.max(0.8, Math.hypot(dx, dz));
        const pull = (0.35 + (z >= 9 ? 0.55 : 0.0)) * Math.min(1.0, this.smoothMidSpill);
        fx += dx * inv * pull;
        fz += dz * inv * pull;
      }
      return [clamp(fx, -1.6, 1.6), clamp(fz, -1.6, 1.6)];
    };

    for (let y = minY; y < GY; y += 1) {
      const wy0 = OY + y;
      for (let z = 0; z < CUTAWAY_GZ; z += 1) {
        const wz0 = OZ + z;
        const wz1 = wz0 + 1.0;
        for (let x = 0; x < GX; x += 1) {
          if (isHybridChute(x, y, z)) continue;
          const idx = vIndex(x, y, z);
          const m = mass[idx];
          if (m < 0.018) continue;

          const wx0 = OX + x;
          const wx1 = wx0 + 1.0;
          const aboveM = isHybridChute(x, y + 1, z) ? 0 : getCellMass(x, y + 1, z);
          const belowEmpty = y > 0 && !this.terrain.isSolid(x, y - 1, z) && getCellMass(x, y - 1, z) < 0.92;
          const smoothTopY = sampleCellSurfaceY(x, y, z);
          const hFrac = (aboveM > 0.018 || belowEmpty) ? 1.0 : (smoothTopY !== null ? smoothTopY - wy0 : clamp(m, 0.09, 1.0));
          const wy1 = wy0 + hFrac;
          const fl = flow[idx];

          // Estimate vertical water depth for color gradient
          let depth = 0.28 + hFrac;
          for (let dy = 1; dy <= 6 && y + dy < GY; dy += 1) {
            if (mass[vIndex(x, y + dy, z)] > 0.08) depth += 1.0;
            else break;
          }
          let belowD = 0;
          for (let dy = 1; dy <= 6 && y - dy >= 0; dy += 1) {
            if (mass[vIndex(x, y - dy, z)] > 0.2) belowD += 0.65;
            else break;
          }
          const colDepth = depth + belowD * 0.55;
          const isFalling = belowEmpty ? 1.0 : 0.0;
          const foam = clamp(fl * (hybridMode ? 0.22 : 0.65) + isFalling * 0.35 + (aboveM > 0.1 && !belowEmpty ? 0.12 : 0), 0, 1);

          // Top face (hidden if water cell above exists)
          const hasTop = aboveM <= 0.018 && !this.terrain.isSolid(x, y + 1, z);
          let y00 = wy1; let y10 = wy1; let y11 = wy1; let y01 = wy1;
          if (hasTop) {
            const [fx, fz] = sampleCellFlow(x, y, z);
            if (hybridMode && !belowEmpty) {
              const maxZ = (y === 11 && z <= 6) ? 6 : (y === 9 && z <= 10) ? 10 : 999;
              y00 = sampleSmoothCornerY(x, y, z, wy1, maxZ);
              y10 = sampleSmoothCornerY(x + 1, y, z, wy1, maxZ);
              y11 = sampleSmoothCornerY(x + 1, y, z + 1, wy1, maxZ);
              y01 = sampleSmoothCornerY(x, y, z + 1, wy1, maxZ);
              // Taper any active spill-edge front corners smoothly down into its dynamic parabolic waterfall crest
              const lipMask = this.suppressedLipMask[idx];
              if (lipMask) {
                const lipTarget = wy0 + clamp(m * 0.74 + 0.10, 0.15, 0.45);
                if (lipMask & 1) { y10 = lerp(y00, lipTarget, 0.78); y11 = lerp(y01, lipTarget, 0.78); }
                if (lipMask & 2) { y00 = lerp(y10, lipTarget, 0.78); y01 = lerp(y11, lipTarget, 0.78); }
                if (lipMask & 4) { y01 = lerp(y00, lipTarget, 0.78); y11 = lerp(y10, lipTarget, 0.78); }
                if (lipMask & 8) { y00 = lerp(y01, lipTarget, 0.78); y10 = lerp(y11, lipTarget, 0.78); }
              }
              const avgNx = -((y10 - y00) + (y11 - y01)) * 0.45;
              const avgNz = -((y01 - y00) + (y11 - y10)) * 0.45;
              const nLen = Math.hypot(avgNx, 1.0, avgNz) || 1.0;
              pushQuad(
                wx0, y01, wz1,
                wx1, y11, wz1,
                wx1, y10, wz0,
                wx0, y00, wz0,
                avgNx / nLen, 1.0 / nLen, avgNz / nLen,
                colDepth, fl, 1.0, foam,
                fx, fz
              );
            } else {
              pushQuad(
                wx0, wy1, wz1,
                wx1, wy1, wz1,
                wx1, wy1, wz0,
                wx0, wy1, wz0,
                0, 1, 0,
                colDepth, fl, 1.0, foam,
                fx, fz
              );
            }
          }

          // Side faces: emit ONLY exposed strips (never internal shared faces!)
          const checkSide = (nx, nz, x0, z0, x1, z1, topA, topB) => {
            const isCutFace = cutaway && z + nz === CUTAWAY_GZ;
            if (!isCutFace && this.isSolidBarrier(x + nx, y, z + nz)) return;
            if (!isCutFace && isHybridLipFront(x, y, z, nx, nz)) return;
            if (!isCutFace && isHybridChute(x + nx, y, z + nz)) return;
            const nm = isCutFace ? 0 : getCellMass(x + nx, y, z + nz);
            const nAbove = isCutFace || isHybridChute(x + nx, y + 1, z + nz) ? 0 : getCellMass(x + nx, y + 1, z + nz);
            const nBelowEmpty = !isCutFace && y > 0 && !this.terrain.isSolid(x + nx, y - 1, z + nz) && getCellMass(x + nx, y - 1, z + nz) < 0.92;
            // In hybrid mode, two adjacent non-falling surface cells share smoothed corners -> no vertical seam strip!
            if (hybridMode && !isCutFace && !belowEmpty && aboveM <= 0.018 && nm >= 0.018 && nAbove <= 0.018 && !nBelowEmpty) {
              return;
            }
            const nTop = nm < 0.018 ? wy0 : wy0 + ((nAbove > 0.018 || nBelowEmpty) ? 1.0 : clamp(nm, 0.09, 1.0));
            const syMax = Math.max(topA, topB);
            if (nTop >= syMax - 0.005) return;
            const sy0 = Math.max(wy0, nTop);
            pushQuad(
              x0, sy0, z0,
              x1, sy0, z1,
              x1, Math.max(sy0, topB), z1,
              x0, Math.max(sy0, topA), z0,
              nx, 0, nz,
              colDepth, isCutFace ? fl * 0.2 : Math.max(fl, isFalling), 0.0, isCutFace ? 0.04 : foam
            );
          };

          checkSide(1, 0, wx1, wz1, wx1, wz0, y11, y10);
          checkSide(-1, 0, wx0, wz0, wx0, wz1, y00, y01);
          checkSide(0, 1, wx0, wz1, wx1, wz1, y01, y11);
          checkSide(0, -1, wx1, wz0, wx0, wz0, y10, y00);
        }
      }
    }

    this.posAttr.needsUpdate = true;
    this.normAttr.needsUpdate = true;
    this.metaAttr.needsUpdate = true;
    this.flowVecAttr.needsUpdate = true;
    this.geometry.index.needsUpdate = true;
    this.geometry.setDrawRange(0, q * 6);
    this.geometry.computeBoundingSphere();
  }

  dispose() {
    this.geometry.dispose();
    this.wetTexture.dispose();
  }
}

/* ============================================================================
 * GLSL SHADERS (SKY, OPTICAL LAGOON, VOXEL WATER, WATERFALL, GOD-RAYS, SLAB)
 * ========================================================================== */

const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vDir = normalize(position);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const SKY_FRAG = /* glsl */ `
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform vec3 uGround;
uniform vec3 uSunDir;
uniform vec3 uSunGlow;
uniform float uStars;
varying vec3 vDir;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec3 d = normalize(vDir);
  float h = clamp(d.y, 0.0, 1.0);
  vec3 col = mix(uHorizon, uZenith, pow(h, 0.52));
  if (d.y < 0.0) {
    col = mix(uHorizon, uGround, pow(clamp(-d.y, 0.0, 1.0), 0.65));
  }

  // Soft stylized cloud bands (dimmed into deep slate at night)
  if (d.y > 0.03) {
    vec2 cuv = d.xz / (d.y + 0.18) * 1.4;
    float c1 = sin(cuv.x * 1.7 + sin(cuv.y * 1.3)) * 0.5 + 0.5;
    float c2 = sin(cuv.y * 2.3 - cos(cuv.x * 1.9)) * 0.5 + 0.5;
    float cloud = smoothstep(0.66, 0.90, c1 * 0.55 + c2 * 0.45) * smoothstep(0.03, 0.25, d.y) * (1.0 - smoothstep(0.65, 0.95, d.y));
    vec3 dayCloud = mix(vec3(0.92, 0.95, 0.98), uSunGlow, 0.22);
    vec3 nightCloud = uHorizon * 1.25 + vec3(0.008, 0.014, 0.026);
    vec3 cloudCol = mix(dayCloud, nightCloud, clamp(uStars, 0.0, 1.0));
    col = mix(col, cloudCol, cloud * (0.40 - uStars * 0.24));
  }

  // Sun / moon disc & halo (restrained moon so planar reflection never blows out at night)
  float sunDot = max(dot(d, normalize(uSunDir)), 0.0);
  float haloPow = mix(14.0, 32.0, clamp(uStars, 0.0, 1.0));
  float haloAmt = mix(0.28, 0.035, clamp(uStars, 0.0, 1.0));
  float discPow = mix(220.0, 640.0, clamp(uStars, 0.0, 1.0));
  float discAmt = mix(1.25, 0.34, clamp(uStars, 0.0, 1.0));
  col += uSunGlow * pow(sunDot, haloPow) * haloAmt;
  col += uSunGlow * pow(sunDot, discPow) * discAmt;

  // Crisp stars at dusk/night
  if (uStars > 0.01 && d.y > 0.08) {
    vec2 suv = floor(d.xz / (d.y + 0.2) * 115.0);
    float st = hash21(suv);
    if (st > 0.9945) {
      col += vec3(0.72, 0.82, 0.98) * uStars * smoothstep(0.08, 0.35, d.y) * 0.55;
    }
  }

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const OPTICAL_WATER_VERT = /* glsl */ `
uniform float uTime;
uniform float uLagoonY;
uniform float uWaveAmp;
uniform float uFreezeAmt;
uniform float uBoilAmt;
uniform sampler2D uRippleMap;
uniform vec4 uRippleBounds; // minX, minZ, invW, invD
uniform mat4 uReflectVP;

varying vec3 vWPos;
varying vec2 vRipUv;
varying vec4 vReflClip;
varying vec4 vClipPos;
varying float vWaveCrest;

void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vec2 ruv = (wp.xz - uRippleBounds.xy) * uRippleBounds.zw;
  vRipUv = ruv;

  float live = 1.0 - uFreezeAmt;
  float amp = uWaveAmp * live;

  // Dual gentle swells matching CPU buoyancy sampler
  float w1 = sin(wp.x * 0.72 + wp.z * 0.41 - uTime * 1.85);
  float w2 = cos(wp.x * -0.53 + wp.z * 0.88 - uTime * 1.42);
  float w3 = sin(wp.x * 1.65 - wp.z * 1.25 + uTime * 2.75);
  float swell = (w1 * 0.055 + w2 * 0.042 + w3 * 0.014) * amp;

  float ripH = (texture2D(uRippleMap, clamp(ruv, 0.0, 1.0)).r - 0.5) * 0.52 * live;
  wp.y += swell + ripH;

  vWPos = wp.xyz;
  vWaveCrest = clamp((w1 * 0.5 + w2 * 0.5) * 0.5 + 0.5, 0.0, 1.0);
  vReflClip = uReflectVP * vec4(wp.x, uLagoonY, wp.z, 1.0);
  vClipPos = projectionMatrix * viewMatrix * wp;
  gl_Position = vClipPos;
}
`;

const GLSL_WATER_COMMON = /* glsl */ `
const mat2 WL_ROT = mat2(0.80, -0.60, 0.60, 0.80);

float wlHash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 wlHash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

float wlNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = wlHash21(i);
  float b = wlHash21(i + vec2(1.0, 0.0));
  float c = wlHash21(i + vec2(0.0, 1.0));
  float d = wlHash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

vec3 wlNoiseD(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  vec2 du = 30.0 * f * f * (f * (f - 2.0) + 1.0);
  float a = wlHash21(i);
  float b = wlHash21(i + vec2(1.0, 0.0));
  float c = wlHash21(i + vec2(0.0, 1.0));
  float d = wlHash21(i + vec2(1.0, 1.0));
  float k1 = b - a;
  float k2 = c - a;
  float k3 = a - b - c + d;
  return vec3(
    a + k1 * u.x + k2 * u.y + k3 * u.x * u.y,
    du.x * (k1 + k3 * u.y),
    du.y * (k2 + k3 * u.x)
  );
}

float wlFbm3(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * wlNoise(p);
    p = WL_ROT * p * 2.04 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return v;
}

// Non-periodic golden-rotated domain-warped wave slope with distance/angle LOD
vec2 wlOrganicSlope(vec2 p, float t, vec2 flowVel, float camDist, float ndotvEst, float freqScale) {
  float lod2 = 1.0 - smoothstep(14.0, 38.0, camDist);
  float lod3 = (1.0 - smoothstep(7.0, 24.0, camDist)) * smoothstep(0.14, 0.55, ndotvEst);
  vec2 fp = p * freqScale;
  vec2 adv = flowVel * t;
  vec2 warp = vec2(
    wlNoise(fp * 0.44 + vec2(t * 0.19, -t * 0.14) - adv * 0.35),
    wlNoise(WL_ROT * fp * 0.48 + vec2(-t * 0.16, t * 0.21) + 7.4 - adv * 0.30)
  ) - 0.5;
  vec2 q = fp + warp * 0.78;
  mat2 r1 = mat2(0.848, -0.530, 0.530, 0.848);
  mat2 r2 = mat2(0.375, -0.927, 0.927, 0.375);
  mat2 r3 = mat2(-0.669, -0.743, 0.743, -0.669);

  vec3 n0 = wlNoiseD(q * 0.84 + vec2(t * 0.32, -t * 0.25) - adv * 0.85);
  vec3 n1 = wlNoiseD(r1 * q * 1.62 + vec2(-t * 0.46, t * 0.39) + 4.3 - (r1 * adv) * 1.25);
  vec2 g = n0.yz * 0.044 + (n1.yz * r1) * 0.032;
  if (lod2 > 0.01) {
    vec3 n2 = wlNoiseD(r2 * q * 3.18 + vec2(t * 0.68, -t * 0.58) + 11.7 - (r2 * adv) * 1.75);
    g += (n2.yz * r2) * (0.020 * lod2);
  }
  if (lod3 > 0.01) {
    vec3 n3 = wlNoiseD(r3 * q * 6.10 + vec2(-t * 0.96, t * 0.82) + 21.1 - (r3 * adv) * 2.25);
    g += (n3.yz * r3) * (0.010 * lod3);
  }
  return g;
}

vec2 wlVoronoi(vec2 x) {
  vec2 n = floor(x);
  vec2 f = fract(x);
  float md = 8.0;
  float md2 = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = wlHash22(n + g);
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < md) {
        md2 = md;
        md = d;
      } else if (d < md2) {
        md2 = d;
      }
    }
  }
  return vec2(sqrt(md), sqrt(md2) - sqrt(md));
}

// Energy-conserving GGX specular lobe (clamped against single-pixel fireflies)
float wlSpecGGX(vec3 N, vec3 V, vec3 L, float roughness) {
  float ndotl = max(dot(N, L), 0.0);
  if (ndotl <= 0.0005) return 0.0;
  float ndotv = max(dot(N, V), 0.001);
  vec3 H = normalize(L + V);
  float ndoth = max(dot(N, H), 0.0);
  float vdoth = max(dot(V, H), 0.0);
  float a = max(roughness * roughness, 0.0025);
  float a2 = a * a;
  float denom = ndoth * ndoth * (a2 - 1.0) + 1.0;
  float D = a2 / (3.14159265 * denom * denom + 0.00001);
  float k = (roughness + 1.0);
  k = (k * k) * 0.125;
  float gv = ndotv / (ndotv * (1.0 - k) + k);
  float gl = ndotl / (ndotl * (1.0 - k) + k);
  float F = 0.02 + 0.98 * pow(1.0 - vdoth, 5.0);
  return min((D * gv * gl * F) / (4.0 * ndotv + 0.001), 3.6);
}

void wlEvalLocalLights(
  vec3 wPos, vec3 N, vec3 V, float roughness,
  vec3 firePos, vec3 fireCol, float fireInt,
  vec3 lant0Pos, float lant0Int,
  vec3 lant1Pos, float lant1Int,
  vec3 lantCol,
  out vec3 outDiff, out vec3 outSpec
) {
  outDiff = vec3(0.0);
  outSpec = vec3(0.0);
  if (fireInt > 0.005) {
    vec3 toL = firePos - wPos;
    float d2 = dot(toL, toL);
    float d = sqrt(d2);
    vec3 L = toL / max(d, 0.001);
    float att = fireInt / (1.0 + d2 * 0.16);
    att *= smoothstep(15.5, 2.2, d);
    float ndl = max(dot(N, L), 0.0);
    outDiff += fireCol * att * (0.28 + 0.72 * ndl);
    outSpec += fireCol * att * wlSpecGGX(N, V, L, max(roughness, 0.16)) * 3.8;
  }
  if (lant0Int > 0.005) {
    vec3 toL = lant0Pos - wPos;
    float d2 = dot(toL, toL);
    float d = sqrt(d2);
    vec3 L = toL / max(d, 0.001);
    float att = lant0Int / (1.0 + d2 * 0.36);
    att *= smoothstep(10.5, 1.2, d);
    float ndl = max(dot(N, L), 0.0);
    outDiff += lantCol * att * (0.35 + 0.65 * ndl);
    outSpec += lantCol * att * wlSpecGGX(N, V, L, max(roughness, 0.15)) * 4.2;
  }
  if (lant1Int > 0.005) {
    vec3 toL = lant1Pos - wPos;
    float d2 = dot(toL, toL);
    float d = sqrt(d2);
    vec3 L = toL / max(d, 0.001);
    float att = lant1Int / (1.0 + d2 * 0.36);
    att *= smoothstep(10.5, 1.2, d);
    float ndl = max(dot(N, L), 0.0);
    outDiff += lantCol * att * (0.35 + 0.65 * ndl);
    outSpec += lantCol * att * wlSpecGGX(N, V, L, max(roughness, 0.15)) * 4.2;
  }
}

void wlComputeOptics(
  float clarity, float boilAmt, float lightLevel,
  vec3 shallowClean, vec3 deepClean,
  out float absorbScale, out float depthRate, out float turbBlend,
  out vec3 shallowTint, out vec3 deepTint
) {
  float c = clamp(clarity, 0.0, 1.0);
  float turb = 1.0 - c;
  absorbScale = mix(0.20, 5.4, pow(turb, 1.55));
  depthRate = mix(0.28, 1.95, pow(turb, 1.25));
  float lit = max(lightLevel, 0.07);
  vec3 boilS = vec3(0.08, 0.44, 0.32) * lit;
  vec3 boilD = vec3(0.02, 0.11, 0.12) * lit;
  vec3 sc = mix(shallowClean, boilS, boilAmt * 0.55);
  vec3 dc = mix(deepClean, boilD, boilAmt * 0.45);
  // Keep default clarity (0.76..1.0) vivid turquoise; shift smoothly to murky silty-jade below 0.76
  turbBlend = smoothstep(0.24, 0.92, turb);
  vec3 turbS = vec3(0.20, 0.24, 0.11) * lit;
  vec3 turbD = vec3(0.055, 0.072, 0.036) * lit;
  shallowTint = mix(sc * 1.08, turbS, turbBlend);
  deepTint = mix(dc, turbD, turbBlend);
}
`;

const OPTICAL_WATER_FRAG = /* glsl */ `
uniform float uTime;
uniform float uNear;
uniform float uFar;
uniform float uClarity;
uniform float uWaveAmp;
uniform float uFreezeAmt;
uniform float uBoilAmt;
uniform float uHasReflect;
uniform vec2 uResolution;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSkyHorizon;
uniform vec3 uSkyZenith;
uniform vec3 uShallowScatter;
uniform vec3 uDeepScatter;
uniform vec3 uUwFogColor;
uniform vec3 uAmbientLight;
uniform float uKeyIrradiance;
uniform float uLightLevel;
uniform float uSpecScale;
uniform float uNightFactor;
uniform vec3 uFirePos;
uniform vec3 uFireColor;
uniform float uFireInt;
uniform vec3 uLantern0Pos;
uniform float uLantern0Int;
uniform vec3 uLantern1Pos;
uniform float uLantern1Int;
uniform vec3 uLanternColor;
uniform sampler2D uSceneColor;
uniform sampler2D uSceneDepth;
uniform sampler2D uReflectMap;
uniform sampler2D uRippleMap;

varying vec3 vWPos;
varying vec2 vRipUv;
varying vec4 vReflClip;
varying vec4 vClipPos;
varying float vWaveCrest;

float linearizeDepth(float d) {
  return (uNear * uFar) / max(0.0001, uFar - d * (uFar - uNear));
}
` + GLSL_WATER_COMMON + /* glsl */ `
void main() {
  vec2 screenUV = gl_FragCoord.xy / max(uResolution, vec2(1.0));
  vec3 toCam = cameraPosition - vWPos;
  float camDist = length(toCam);
  vec3 V = toCam / max(camDist, 0.0001);
  vec3 L = normalize(uSunDir);

  float live = 1.0 - uFreezeAmt;
  float amp = uWaveAmp * live;
  vec2 p = vWPos.xz;
  float t = uTime;

  // Soft 5-tap filtered ripple sample (eliminates 8-bit quantization stair-steps on night highlights)
  vec2 ruv = clamp(vRipUv, 0.0, 1.0);
  vec2 rTexel = vec2(1.0 / 128.0);
  vec4 ripC = texture2D(uRippleMap, ruv);
  vec2 ripSlope = (ripC.gb - 0.5) * 0.40
    + (texture2D(uRippleMap, ruv + vec2(rTexel.x, 0.0)).gb - 0.5) * 0.15
    + (texture2D(uRippleMap, ruv - vec2(rTexel.x, 0.0)).gb - 0.5) * 0.15
    + (texture2D(uRippleMap, ruv + vec2(0.0, rTexel.y)).gb - 0.5) * 0.15
    + (texture2D(uRippleMap, ruv - vec2(0.0, rTexel.y)).gb - 0.5) * 0.15;

  // Gentle large swell derivatives + non-periodic organic FBM capillary slope (zero diagonal grid!)
  float swellX = cos(p.x * 0.72 + p.y * 0.41 - t * 1.85) * 0.022
               + sin(p.x * -0.53 + p.y * 0.88 - t * 1.42) * 0.015;
  float swellZ = cos(p.x * 0.72 + p.y * 0.41 - t * 1.85) * 0.013
               - sin(p.x * -0.53 + p.y * 0.88 - t * 1.42) * 0.024;
  float ndotvEst = clamp(abs(V.y), 0.0, 1.0);
  vec2 orgSlope = wlOrganicSlope(p, t, vec2(0.04, 0.08), camDist, ndotvEst, 0.92);

  float gx = swellX + orgSlope.x;
  float gz = swellZ + orgSlope.y;

  if (uBoilAmt > 0.01) {
    vec2 bs = wlOrganicSlope(p * 2.1, t * 2.4, vec2(0.0), camDist, ndotvEst, 1.4);
    gx += bs.x * 1.85 * uBoilAmt;
    gz += bs.y * 1.85 * uBoilAmt;
  }

  float slopeScale = (0.38 + 0.78 * amp) * mix(1.0, 0.68, uNightFactor * 0.65);
  float ripScale = 0.78 * live * (1.0 - smoothstep(16.0, 42.0, camDist) * 0.45);
  gx = gx * slopeScale + ripSlope.x * ripScale;
  gz = gz * slopeScale + ripSlope.y * ripScale;
  vec3 N = normalize(vec3(-gx, 1.0, -gz));

  // Underwater underside view: Snell's window (properly attenuated at night)
  if (!gl_FrontFacing) {
    vec3 Nb = normalize(vec3(gx * 0.85, -1.0, gz * 0.85));
    float cosT = max(dot(Nb, V), 0.0);
    float snell = smoothstep(0.56, 0.74, cosT);
    vec2 skyUv = clamp(screenUV + Nb.xz * 0.055, 0.002, 0.998);
    vec3 aboveCol = texture2D(uSceneColor, skyUv).rgb;
    vec3 skyFallback = mix(uSkyHorizon, uSkyZenith, clamp(cosT * 1.1, 0.0, 1.0));
    vec3 windowCol = mix(aboveCol, skyFallback + uSunColor * 0.35 * uKeyIrradiance, 0.35);
    vec3 refrRay = normalize(vec3(V.x * 1.25, max(0.2, -V.y), V.z * 1.25) - Nb * 0.35);
    float sGlint = pow(max(dot(refrRay, L), 0.0), 48.0);
    windowCol += uSunColor * sGlint * 1.05 * uKeyIrradiance;
    float rim = smoothstep(0.52, 0.66, cosT) * (1.0 - smoothstep(0.66, 0.78, cosT));
    windowCol += mix(vec3(0.18, 0.45, 0.58), vec3(0.45, 0.92, 1.0), uLightLevel) * rim * 0.55 * max(0.18, uLightLevel);
    vec3 tirCol = mix(uDeepScatter * 1.15, uShallowScatter * 0.68, 0.35 + 0.35 * wlNoise(p * 1.1 + t * 0.5));
    tirCol += vec3(0.05, 0.22, 0.30) * pow(1.0 - cosT, 2.0) * max(0.15, uLightLevel);
    vec3 outCol = mix(tirCol, windowCol, snell);
    if (uFreezeAmt > 0.01) {
      vec2 vor = wlVoronoi(p * 1.15);
      float crack = 1.0 - smoothstep(0.0, 0.06, vor.y);
      vec3 iceTint = vec3(0.76, 0.93, 1.0) * (uAmbientLight + uSunColor * uKeyIrradiance * 0.45);
      outCol = mix(outCol, iceTint * (0.75 + 0.35 * crack), uFreezeAmt * 0.68);
    }
    gl_FragColor = vec4(outCol, 0.96);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  }

  // Reconstruct linear scene depth for Beer-Lambert & bleed-free refraction
  float rawSceneD = texture2D(uSceneDepth, screenUV).r;
  float sceneLin = linearizeDepth(rawSceneD);
  float fragLin = linearizeDepth(gl_FragCoord.z);
  float rawDist = max(0.0, sceneLin - fragLin);

  float turb = 1.0 - clamp(uClarity, 0.0, 1.0);
  vec2 refrOffset = vec2(N.x, N.z) * 0.034 * smoothstep(0.0, 0.8, rawDist) * (0.2 + 0.8 * live) * mix(1.0, 0.28, turb);
  vec2 refrUV = clamp(screenUV + refrOffset, 0.002, 0.998);
  float refrSceneLin = linearizeDepth(texture2D(uSceneDepth, refrUV).r);
  float refrDist = refrSceneLin - fragLin;
  if (refrDist < 0.015) {
    refrUV = screenUV;
    refrDist = rawDist;
  }
  refrDist = max(0.0, refrDist);

  float vertApprox = refrDist * max(0.30, V.y);
  float optDepth = mix(vertApprox, refrDist, 0.45);

  // Beer-Lambert exponential absorption + volumetric turbidity scattering
  float absorbScale;
  float depthRate;
  float turbBlend;
  vec3 shallowTint;
  vec3 deepTint;
  wlComputeOptics(uClarity, uBoilAmt, uLightLevel, uShallowScatter, uDeepScatter, absorbScale, depthRate, turbBlend, shallowTint, deepTint);
  vec3 sigma = mix(vec3(0.48, 0.19, 0.11), vec3(0.62, 0.48, 0.56), turbBlend) * absorbScale;
  vec3 transmittance = exp(-sigma * optDepth);
  // Subtle surface-layer silt veil so very turbid water feels cloudy even in the shallows
  transmittance *= mix(1.0, exp(-optDepth * 1.45), turbBlend * 0.65);

  vec3 bgCol = texture2D(uSceneColor, refrUV).rgb;
  vec3 bodyScatter = mix(shallowTint, deepTint, 1.0 - exp(-optDepth * depthRate));

  // Local warm campfire & floating lantern illumination
  float distRough = smoothstep(8.0, 38.0, camDist) * 0.14;
  float angleRough = pow(1.0 - max(dot(N, V), 0.0), 2.5) * 0.06;
  float roughness = clamp(mix(0.11, 0.28, uFreezeAmt) + distRough + angleRough + uNightFactor * 0.055 + turbBlend * 0.04, 0.09, 0.52);
  vec3 localDiff;
  vec3 localSpec;
  wlEvalLocalLights(
    vWPos, N, V, roughness,
    uFirePos, uFireColor, uFireInt,
    uLantern0Pos, uLantern0Int,
    uLantern1Pos, uLantern1Int,
    uLanternColor,
    localDiff, localSpec
  );
  // Suspended particles scatter gentle warm glow from nearby lanterns & fire
  bodyScatter += localDiff * mix(0.06, 0.20, turbBlend);

  vec3 refracted = mix(bodyScatter, bgCol * mix(vec3(0.92, 0.99, 1.02), vec3(0.76, 0.80, 0.66), turbBlend), transmittance);

  // Subtle subsurface turquoise glow through wave crests (scaled by true sun irradiance!)
  float sss = pow(clamp(dot(V, -L + N * 0.42), 0.0, 1.0), 3.2) * (0.25 + 0.75 * vWaveCrest) * live;
  refracted += shallowTint * sss * 0.28 * uKeyIrradiance * (1.0 - turbBlend * 0.6);

  // Real planar mirror reflection sampled via projective matrix
  vec3 reflDir = reflect(-V, N);
  vec3 skyRefl = mix(uSkyHorizon, uSkyZenith, pow(clamp(reflDir.y, 0.0, 1.0), 0.55));
  vec3 reflCol = skyRefl;
  if (uHasReflect > 0.5 && vReflClip.w > 0.001) {
    vec2 reflUV = (vReflClip.xy / vReflClip.w) * 0.5 + 0.5;
    reflUV += vec2(N.x, N.z) * 0.036 * (0.15 + 0.85 * live);
    if (reflUV.x > 0.001 && reflUV.x < 0.999 && reflUV.y > 0.001 && reflUV.y < 0.999) {
      vec3 planar = texture2D(uReflectMap, reflUV).rgb;
      float edgeFade = smoothstep(0.0, 0.06, min(min(reflUV.x, 1.0 - reflUV.x), min(reflUV.y, 1.0 - reflUV.y)));
      reflCol = mix(skyRefl, planar, edgeFade);
    }
  }

  // Physically grounded Schlick Fresnel (F0 = 0.02 for water)
  float F0 = mix(0.022, 0.14, uFreezeAmt);
  float ndotv = max(dot(N, V), 0.0);
  float fresnel = F0 + (1.0 - F0) * pow(1.0 - ndotv, 4.6);
  fresnel = clamp(fresnel * mix(0.88, 1.0, uFreezeAmt) * mix(1.0, 0.62, uNightFactor), 0.0, 0.85);
  fresnel *= mix(0.32, 1.0, smoothstep(0.0, 0.45, refrDist));

  vec3 col = mix(refracted, reflCol, fresnel);

  // Energy-conserving GGX key specular (sun/moon) + warm local fire/lantern reflections
  float keySpec = wlSpecGGX(N, V, L, roughness) * 2.1 + wlSpecGGX(N, V, L, clamp(roughness + 0.18, 0.22, 0.65)) * 0.35;
  col += uSunColor * keySpec * uSpecScale * mix(1.0, 0.52, uFreezeAmt);
  col += localSpec * mix(0.75, 1.25, uNightFactor);

  // Shoreline & obstacle depth-based lacy foam + dynamic wake/plunge foam (lit by environment!)
  float fn1 = wlNoise(p * 2.6 + vec2(t * 0.42, -t * 0.32));
  float fn2 = wlNoise(WL_ROT * p * 5.8 - vec2(t * 0.58, t * 0.47));
  float fn = fn1 * 0.58 + fn2 * 0.42;
  float lap = sin(refrDist * 13.0 - t * 2.8) * 0.5 + 0.5;
  float shoreBand = 1.0 - smoothstep(0.0, 0.56, refrDist);
  float lacy = smoothstep(0.34, 0.74, shoreBand * (0.48 + 0.60 * lap) + (fn - 0.5) * 0.46);
  float contactRim = (1.0 - smoothstep(0.0, 0.072, refrDist)) * (0.60 + 0.40 * fn);
  float shoreMask = max(lacy * 0.76, contactRim * 0.86) * smoothstep(0.0, 0.012, rawDist);

  float ripFoam = ripC.a * smoothstep(0.20, 0.78, fn + ripC.a * 0.34);
  float boilFoam = uBoilAmt * smoothstep(0.58, 0.86, fn2 * wlNoise(p * 7.2 + t * 2.2)) * 0.72;
  float totalFoam = clamp(max(shoreMask, ripFoam * 0.90) + boilFoam, 0.0, 0.92);
  vec3 foamLight = uAmbientLight + uSunColor * uKeyIrradiance * (0.35 + 0.65 * max(L.y, 0.0)) + localDiff * 0.65;
  vec3 foamAlbedo = mix(vec3(0.86, 0.94, 0.97), vec3(0.76, 0.78, 0.66), turbBlend * 0.55);
  vec3 foamCol = foamAlbedo * foamLight;
  col = mix(col, foamCol, totalFoam);

  // Scheme C Freeze phase: translucent ice sheet with procedural Voronoi cracks
  if (uFreezeAmt > 0.01) {
    vec2 vor = wlVoronoi(p * 0.92);
    float crackMain = 1.0 - smoothstep(0.0, 0.048, vor.y);
    float crackSub = (1.0 - smoothstep(0.0, 0.032, wlVoronoi(p * 2.35 + 4.1).y)) * 0.5;
    float frost = wlNoise(p * 3.1) * 0.55 + wlNoise(p * 8.4) * 0.25;
    vec3 iceLight = uAmbientLight + uSunColor * uKeyIrradiance * 0.6 + localDiff * 0.45;
    vec3 iceBase = mix(vec3(0.45, 0.76, 0.88), vec3(0.82, 0.93, 0.98), frost) * iceLight;
    float iceCover = uFreezeAmt * (0.38 + 0.28 * frost + 0.25 * shoreMask);
    col = mix(col, iceBase, clamp(iceCover, 0.0, 0.76));
    col += vec3(0.85, 0.95, 1.0) * iceLight * (crackMain + crackSub) * uFreezeAmt * 0.62;
  }

  float alpha = smoothstep(0.0, 0.055, rawDist);
  alpha = max(alpha, totalFoam * 0.88);
  alpha = max(alpha, uFreezeAmt * 0.82);

  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.98));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const VOXEL_WATER_VERT = /* glsl */ `
attribute vec4 aWaterMeta; // (depth, flow, isTop, foam)
attribute vec2 aFlowVec;   // (vx, vz) surface flow vector
varying vec3 vWPos;
varying vec3 vWNorm;
varying vec4 vMeta;
varying vec2 vFlowVec;

void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWPos = wp.xyz;
  vWNorm = normalize(mat3(modelMatrix) * normal);
  vMeta = aWaterMeta;
  vFlowVec = aFlowVec;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const VOXEL_WATER_FRAG = /* glsl */ `
uniform float uTime;
uniform float uNear;
uniform float uFar;
uniform float uClarity;
uniform float uWaveAmp;
uniform float uHybridOptical; // 1.0 = Scheme A/C seamless optical pool, 0.0 = Scheme B crisp voxel fluid
uniform float uHasRefract;    // 1.0 in main pass, 0.0 in planar reflection pass or Scheme B
uniform vec2 uResolution;
uniform float uClipY;
uniform float uClipSign;
uniform float uFreezeAmt;
uniform float uBoilAmt;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSkyHorizon;
uniform vec3 uSkyZenith;
uniform vec3 uShallowScatter;
uniform vec3 uDeepScatter;
uniform vec3 uAmbientLight;
uniform float uKeyIrradiance;
uniform float uLightLevel;
uniform float uSpecScale;
uniform float uNightFactor;
uniform vec3 uFirePos;
uniform vec3 uFireColor;
uniform float uFireInt;
uniform vec3 uLantern0Pos;
uniform float uLantern0Int;
uniform vec3 uLantern1Pos;
uniform float uLantern1Int;
uniform vec3 uLanternColor;
uniform sampler2D uSceneColor;
uniform sampler2D uSceneDepth;

varying vec3 vWPos;
varying vec3 vWNorm;
varying vec4 vMeta;
varying vec2 vFlowVec;

float linearizeDepth(float d) {
  return (uNear * uFar) / max(0.0001, uFar - d * (uFar - uNear));
}
` + GLSL_WATER_COMMON + /* glsl */ `
void main() {
  if (uClipSign != 0.0 && (vWPos.y - uClipY) * uClipSign < 0.0) discard;

  vec3 baseN = normalize(vWNorm);
  vec3 toCam = cameraPosition - vWPos;
  float camDist = length(toCam);
  vec3 V = toCam / max(camDist, 0.0001);
  vec3 L = normalize(uSunDir);
  if (!gl_FrontFacing) baseN = -baseN;

  float depthAttr = vMeta.x;
  float fl = vMeta.y;
  float isTop = vMeta.z;
  float foamIn = vMeta.w;

  float live = 1.0 - uFreezeAmt;
  float t = uTime * live;
  float turb = 1.0 - clamp(uClarity, 0.0, 1.0);

  // Compute organic non-periodic flow-advected ripples (zero square cell grid lines!)
  vec2 flowVel = isTop > 0.5 ? vFlowVec : vec2(0.0, -1.0 - fl * 1.4);
  float flowMag = length(flowVel);
  vec2 sampleP = isTop > 0.5 ? vWPos.xz : vec2(vWPos.x + vWPos.z, vWPos.y);
  float ndotvEst = clamp(abs(dot(baseN, V)), 0.0, 1.0);
  float freq = isTop > 0.5 ? 1.32 : 1.85;
  vec2 orgSlope = wlOrganicSlope(sampleP, t, flowVel * 0.72, camDist, ndotvEst, freq);

  // Subtle elongated flow ribbons pointing toward the spillway notch
  float flowStreak = 0.0;
  if (isTop > 0.5 && flowMag > 0.12) {
    vec2 fDir = flowVel / flowMag;
    vec2 fPerp = vec2(-fDir.y, fDir.x);
    vec2 fUv = vec2(dot(vWPos.xz, fPerp) * 3.6, dot(vWPos.xz, fDir) * 1.25 - t * (1.2 + flowMag * 1.1));
    float s = wlFbm3(fUv + vec2(0.0, wlNoise(fUv * 0.7) * 0.8));
    flowStreak = smoothstep(0.56, 0.84, s) * clamp((flowMag - 0.12) * 0.55, 0.0, 0.36) * live;
  }

  float slopeAmp = (0.35 + 0.62 * uWaveAmp) * live * mix(0.55, 0.95, uHybridOptical);
  vec3 N = baseN;
  if (isTop > 0.5) {
    N = normalize(vec3(baseN.x - orgSlope.x * slopeAmp, max(0.35, baseN.y), baseN.z - orgSlope.y * slopeAmp));
  } else {
    vec3 tangent = normalize(abs(baseN.x) > 0.5 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0));
    vec3 bitan = vec3(0.0, 1.0, 0.0);
    N = normalize(baseN + (tangent * orgSlope.x + bitan * orgSlope.y) * slopeAmp * 0.75);
  }

  float absorbScale;
  float depthRate;
  float turbBlend;
  vec3 shallowTint;
  vec3 deepTint;
  wlComputeOptics(uClarity, uBoilAmt, uLightLevel, uShallowScatter, uDeepScatter, absorbScale, depthRate, turbBlend, shallowTint, deepTint);

  float distRough = smoothstep(6.0, 32.0, camDist) * 0.14;
  float roughness = clamp(mix(0.10, 0.28, uFreezeAmt) + distRough + uNightFactor * 0.06 + turbBlend * 0.05, 0.09, 0.52);
  vec3 localDiff;
  vec3 localSpec;
  wlEvalLocalLights(
    vWPos, N, V, roughness,
    uFirePos, uFireColor, uFireInt,
    uLantern0Pos, uLantern0Int,
    uLantern1Pos, uLantern1Int,
    uLanternColor,
    localDiff, localSpec
  );

  vec3 foamLight = uAmbientLight + uSunColor * uKeyIrradiance * (0.35 + 0.65 * max(dot(N, L), 0.0)) + localDiff * 0.68;
  vec3 foamAlbedo = mix(vec3(0.86, 0.94, 0.97), vec3(0.76, 0.78, 0.66), turbBlend * 0.55);

  if (uHybridOptical > 0.5 && uHasRefract > 0.5) {
    // True depth-buffer Beer-Lambert absorption & bleed-free refraction (matches lower optical lagoon!)
    vec2 screenUV = gl_FragCoord.xy / max(uResolution, vec2(1.0));
    float rawSceneD = texture2D(uSceneDepth, screenUV).r;
    float sceneLin = linearizeDepth(rawSceneD);
    float fragLin = linearizeDepth(gl_FragCoord.z);
    float rawDist = max(0.0, sceneLin - fragLin);

    vec2 refrOff = vec2(N.x, N.z) * 0.026 * smoothstep(0.0, 0.55, rawDist) * (0.2 + 0.8 * live) * mix(1.0, 0.25, turb);
    vec2 refrUV = clamp(screenUV + refrOff, 0.002, 0.998);
    float refrLin = linearizeDepth(texture2D(uSceneDepth, refrUV).r);
    float refrDist = refrLin - fragLin;
    if (refrDist < 0.01) {
      refrUV = screenUV;
      refrDist = rawDist;
    }
    refrDist = max(0.0, refrDist);
    // Boost shallow basin optical thickness slightly so clarity slider reads vividly in 0.5m pools too
    float optDepth = refrDist * mix(1.05, 2.65, turbBlend);
    vec3 sigma = mix(vec3(0.54, 0.21, 0.12), vec3(0.76, 0.60, 0.72), turbBlend) * absorbScale;
    vec3 transmittance = exp(-sigma * optDepth) * mix(1.0, exp(-optDepth * 2.25), turbBlend * 0.80);
    vec3 bgCol = texture2D(uSceneColor, refrUV).rgb;
    vec3 bodyScatter = mix(shallowTint, deepTint, 1.0 - exp(-optDepth * (depthRate + 0.55)));
    bodyScatter += localDiff * mix(0.08, 0.24, turbBlend);
    vec3 refracted = mix(bodyScatter, bgCol * mix(vec3(0.90, 0.99, 1.02), vec3(0.76, 0.80, 0.66), turbBlend), transmittance);

    // Subtle crisp sky reflection + Fresnel
    vec3 reflDir = reflect(-V, N);
    vec3 skyRefl = mix(uSkyHorizon, uSkyZenith, pow(clamp(reflDir.y, 0.0, 1.0), 0.55));
    float F0 = mix(0.024, 0.14, uFreezeAmt);
    float ndotv = max(dot(N, V), 0.0);
    float fresnel = F0 + (1.0 - F0) * pow(1.0 - ndotv, 4.4);
    fresnel = clamp(fresnel * mix(0.78, 0.95, uFreezeAmt) * mix(1.0, 0.58, uNightFactor), 0.0, 0.78);
    fresnel *= mix(0.28, 1.0, smoothstep(0.0, 0.35, refrDist));

    vec3 col = mix(refracted, skyRefl, fresnel);

    // GGX specular + warm local campfire/lantern reflection
    float keySpec = wlSpecGGX(N, V, L, roughness) * 1.85;
    col += uSunColor * keySpec * uSpecScale * mix(1.0, 0.5, uFreezeAmt);
    col += localSpec * mix(0.8, 1.35, uNightFactor);

    // Soft organic shoreline wisps hugging stone basin walls (broken up by noise, never a crisp CAD outline!)
    float fn = wlNoise(vWPos.xz * 4.4 + vec2(t * 0.42, -t * 0.35)) * 0.55
             + wlNoise(WL_ROT * vWPos.xz * 9.6 - vec2(t * 0.58, t * 0.48)) * 0.45;
    float edgeBand = 1.0 - smoothstep(0.0, 0.22, refrDist);
    float lacyEdge = smoothstep(0.46, 0.84, edgeBand * 0.78 + (fn - 0.5) * 0.58) * smoothstep(0.0, 0.014, rawDist);
    float contact = (1.0 - smoothstep(0.0, 0.036, refrDist)) * smoothstep(0.42, 0.82, fn) * smoothstep(0.0, 0.010, rawDist);
    float totalFoam = clamp(max(lacyEdge * 0.42, contact * 0.40) + flowStreak * 0.34 + foamIn * 0.12 * fn, 0.0, 0.74);
    col = mix(col, foamAlbedo * foamLight, totalFoam);

    // Subtle freeze frost overlay
    if (uFreezeAmt > 0.01) {
      vec2 vor = wlVoronoi(vWPos.xz * 1.25);
      float crack = 1.0 - smoothstep(0.0, 0.045, vor.y);
      float frost = wlNoise(vWPos.xz * 4.2) * 0.6 + 0.25;
      vec3 iceCol = mix(vec3(0.45, 0.76, 0.88), vec3(0.82, 0.93, 0.98), frost) * foamLight;
      col = mix(col, iceCol, clamp(uFreezeAmt * (0.48 + 0.25 * frost), 0.0, 0.78));
      col += vec3(0.85, 0.95, 1.0) * foamLight * crack * uFreezeAmt * 0.52;
    }

    float alpha = smoothstep(0.0, 0.032, rawDist);
    alpha = max(alpha, totalFoam * 0.85);
    alpha = max(alpha, uFreezeAmt * 0.82);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.98));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  }

  // Scheme B crisp voxel fluid (or planar reflection pass fallback) - zero cheap grid lines!
  float optDepth = max(0.18, depthAttr) * mix(0.65, 1.65, turbBlend);
  vec3 sigma = mix(vec3(0.42, 0.17, 0.10), vec3(0.62, 0.48, 0.56), turbBlend) * absorbScale * 0.55;
  float dT = 1.0 - exp(-optDepth * (0.35 + turbBlend * 0.85));
  vec3 col = mix(shallowTint, deepTint, pow(clamp(dT, 0.0, 1.0), 0.78));
  col += localDiff * mix(0.08, 0.22, turbBlend);

  // Subtle voxel bevel darkening near cell corners ONLY in Scheme B (never harsh white border lines!)
  float bevel = 1.0;
  if (uHybridOptical < 0.5) {
    vec2 cell = isTop > 0.5 ? fract(vWPos.xz) : fract(vec2(vWPos.x + vWPos.z, vWPos.y));
    float dEdge = min(min(cell.x, 1.0 - cell.x), min(cell.y, 1.0 - cell.y));
    bevel = mix(0.90, 1.02, smoothstep(0.0, 0.09, dEdge));
  }

  // Soft directional volume shade scaled by real lighting
  float faceShade = baseN.y > 0.5 ? 1.0 : (abs(baseN.x) > 0.5 ? 0.86 : 0.92);
  col *= bevel * faceShade;

  vec3 reflDir = reflect(-V, N);
  vec3 skyRefl = mix(uSkyHorizon, uSkyZenith, pow(clamp(reflDir.y, 0.0, 1.0), 0.55));
  float fresnel = 0.03 + 0.97 * pow(1.0 - max(dot(N, V), 0.0), 4.2);
  col = mix(col, skyRefl, clamp(fresnel * mix(0.62, 0.42, uNightFactor), 0.0, 0.72));

  // Soft organic surface caustic shimmer / side falling filaments (non-periodic FBM)
  float pat = 0.0;
  if (isTop > 0.5) {
    float r = wlFbm3(vWPos.xz * 2.1 - flowVel * t * 0.9 + vec2(t * 0.25, -t * 0.2));
    pat = smoothstep(0.58, 0.86, r) * 0.14 * uLightLevel + flowStreak * 0.25;
  } else {
    vec2 sUv = vec2((vWPos.x + vWPos.z) * 4.2, vWPos.y * 1.45 + t * (2.6 + fl * 2.2));
    float s = wlFbm3(sUv + vec2(wlNoise(sUv * 0.7) * 0.65, 0.0));
    pat = smoothstep(0.50, 0.82, s) * (0.18 + 0.34 * fl);
  }
  col = mix(col, foamAlbedo * foamLight, clamp(pat + foamIn * 0.22, 0.0, 0.72));

  // GGX specular + local warm point lights
  float keySpec = wlSpecGGX(N, V, L, roughness) * 1.5;
  col += uSunColor * keySpec * uSpecScale;
  col += localSpec;

  if (uFreezeAmt > 0.01) {
    vec2 vor = wlVoronoi(vWPos.xz * 1.25);
    float crack = 1.0 - smoothstep(0.0, 0.045, vor.y);
    col = mix(col, vec3(0.74, 0.90, 0.96) * foamLight, uFreezeAmt * 0.62);
    col += vec3(0.85, 0.95, 1.0) * foamLight * crack * uFreezeAmt * 0.45;
  }

  float baseAlpha = mix(0.46, 0.86, clamp(1.0 - exp(-optDepth * 0.65) + foamIn * 0.22 + turbBlend * 0.42 + uFreezeAmt * 0.25, 0.0, 1.0));
  if (uHybridOptical > 0.5) baseAlpha = mix(0.58, 0.92, clamp(turbBlend + uFreezeAmt * 0.4, 0.0, 1.0));
  gl_FragColor = vec4(col, clamp(baseAlpha, 0.35, 0.94));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const WATERFALL_VERT = /* glsl */ `
attribute vec4 aWfMeta; // (sNorm, speedRatio, edgeAbs, faceCn)
attribute vec2 aWfFlow; // (ribbonAlpha, ribbonSpeed)
uniform float uTime;
uniform float uFreezeAmt;
varying vec2 vUv;
varying vec3 vWPos;
varying vec3 vWNorm;
varying vec4 vWfMeta;
varying vec2 vWfFlow;

void main() {
  vUv = uv;
  vWfMeta = aWfMeta;
  vWfFlow = aWfFlow;
  float s = aWfMeta.x;
  float edge = aWfMeta.z;
  float t = uTime * (1.0 - uFreezeAmt * 0.96);

  vec3 p = position;
  // Subtle organic traveling surface turbulence along outward normal (zero jitter at stone lip!)
  float turbMask = smoothstep(0.18, 0.72, s) * (1.0 - edge * 0.35);
  float w1 = sin(uv.y * 5.4 - t * 9.2 + uv.x * 7.3);
  float w2 = cos(uv.y * 10.7 - t * 13.8 - uv.x * 11.9 + 1.4);
  float disp = (w1 * 0.020 + w2 * 0.010) * turbMask * (1.0 - uFreezeAmt * 0.85) * clamp(aWfFlow.x, 0.25, 1.0);
  p += normal * disp;

  vec4 wp = modelMatrix * vec4(p, 1.0);
  vWPos = wp.xyz;
  vWNorm = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const WATERFALL_FRAG = /* glsl */ `
uniform float uTime;
uniform float uClarity;
uniform float uFreezeAmt;
uniform float uBoilAmt;
uniform float uHasRefract;
uniform vec2 uResolution;
uniform float uClipY;
uniform float uClipSign;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSkyHorizon;
uniform vec3 uSkyZenith;
uniform vec3 uShallowScatter;
uniform vec3 uDeepScatter;
uniform vec3 uAmbientLight;
uniform float uKeyIrradiance;
uniform float uLightLevel;
uniform float uSpecScale;
uniform float uNightFactor;
uniform vec3 uFirePos;
uniform vec3 uFireColor;
uniform float uFireInt;
uniform vec3 uLantern0Pos;
uniform float uLantern0Int;
uniform vec3 uLantern1Pos;
uniform float uLantern1Int;
uniform vec3 uLanternColor;
uniform sampler2D uSceneColor;
uniform sampler2D uSceneDepth;

varying vec2 vUv;
varying vec3 vWPos;
varying vec3 vWNorm;
varying vec4 vWfMeta;
varying vec2 vWfFlow;
` + GLSL_WATER_COMMON + /* glsl */ `
void main() {
  if (uClipSign != 0.0 && (vWPos.y - uClipY) * uClipSign < 0.0) discard;
  float flowAlpha = vWfFlow.x;
  float flowSpeed = vWfFlow.y;
  if (flowAlpha <= 0.01) discard;

  float s = vWfMeta.x;
  float speedRatio = vWfMeta.y;
  float edge = vWfMeta.z;
  float faceCn = vWfMeta.w;
  float live = 1.0 - uFreezeAmt * 0.96;
  float t = uTime * live;

  vec3 N = normalize(vWNorm);
  if (!gl_FrontFacing) N = -N;
  vec3 toCam = cameraPosition - vWPos;
  float camDist = length(toCam);
  vec3 V = toCam / max(camDist, 0.0001);
  vec3 L = normalize(uSunDir);

  // Domain-warped non-periodic vertical filaments accelerating & stretching down the parabola
  float backOff = faceCn < 0.0 ? 2.73 : 0.0;
  float stretch = 1.0 / (0.64 + 0.44 * speedRatio);
  float spd = clamp(flowSpeed, 0.35, 1.55);
  float scroll = t * (2.35 + 1.15 * spd);

  vec2 warpUv = vec2(vUv.x * 3.4 + backOff, vUv.y * 0.95 - scroll * 0.48);
  vec2 warp = vec2(
    wlNoise(warpUv) - 0.5,
    wlNoise(WL_ROT * warpUv + 5.7) - 0.5
  );

  vec2 uvBroad = vec2(vUv.x * 5.2 + backOff + warp.x * 0.48, vUv.y * stretch * 1.15 - scroll * 0.92 + warp.y * 0.22);
  vec2 uvFine = vec2(vUv.x * 12.6 + backOff + 3.1 - warp.x * 0.36, vUv.y * stretch * 2.15 - scroll * 1.56);
  vec2 uvMist = vec2(vUv.x * 7.8 + backOff + 7.4 + warp.y * 0.32, vUv.y * stretch * 1.50 - scroll * 1.22);

  float fBroad = wlFbm3(uvBroad);
  float fFine = wlNoise(uvFine) * 0.62 + wlNoise(WL_ROT * uvFine * 1.9 + 2.3) * 0.38;
  float fMist = wlNoise(uvMist);
  // Crisp high-contrast vertical glassy ribbons & braided frothy filaments
  float ribbon = pow(clamp(fBroad * 1.18, 0.0, 1.0), 1.35);
  float thread = pow(clamp(fFine * 1.25, 0.0, 1.0), 1.65);
  float filaments = ribbon * 0.48 + thread * 0.38 + fMist * 0.14;

  // Perturb normal smoothly from elongated filament slope for crisp wet specular highlights
  float dn = (fFine - 0.5) * 0.52 + (fBroad - 0.5) * 0.32;
  vec3 Np = normalize(N + vec3(dn * 0.70, dn * 0.24, -dn * 0.48));

  // Physical air entrainment: glassy aqua overfall crest -> braided turquoise + foam sheet -> frothy plunge base
  float crestBend = exp(-pow((s - 0.25) / 0.09, 2.0)) * 0.14;
  float midAir = smoothstep(0.22, 0.80, s) * 0.24;
  float plungeAir = smoothstep(0.70, 0.98, s) * 0.42;
  float edgeAir = smoothstep(0.68, 0.98, edge) * 0.18;
  float aeration = clamp(smoothstep(0.44, 0.82, filaments * 0.92 + crestBend + midAir + plungeAir + edgeAir), 0.0, 1.0);
  // Keep upper approach & rounded overfall lip clearly glassy and translucent
  aeration *= mix(0.28, 1.0, smoothstep(0.08, 0.34, s));

  // Core refractive water tint (linked to clarity & day/night lighting)
  float absorbScale;
  float depthRate;
  float turbBlend;
  vec3 shallowTint;
  vec3 deepTint;
  wlComputeOptics(uClarity, uBoilAmt, uLightLevel, uShallowScatter, uDeepScatter, absorbScale, depthRate, turbBlend, shallowTint, deepTint);

  vec3 localDiff;
  vec3 localSpec;
  wlEvalLocalLights(
    vWPos, Np, V, 0.14,
    uFirePos, uFireColor, uFireInt,
    uLantern0Pos, uLantern0Int,
    uLantern1Pos, uLantern1Int,
    uLanternColor,
    localDiff, localSpec
  );
  // Stone divider partially shields the waterfall from the campfire; warm rim kisses only the campfire-facing flank
  float fireExpose = smoothstep(-0.9, 2.2, vWPos.x) * 0.58 + 0.10;
  localDiff *= fireExpose;
  localSpec *= fireExpose;

  vec3 bodyCol = mix(deepTint * 1.15, shallowTint * 1.28, 0.58 + 0.36 * fBroad);
  if (uHasRefract > 0.5) {
    vec2 screenUV = gl_FragCoord.xy / max(uResolution, vec2(1.0));
    vec2 rOff = vec2(Np.x, -Np.z) * 0.026 * (1.0 - aeration * 0.72) * (1.0 - turbBlend * 0.65);
    vec3 bg = texture2D(uSceneColor, clamp(screenUV + rOff, 0.002, 0.998)).rgb;
    float clarityVis = mix(0.62, 0.16, turbBlend) * (1.0 - aeration * 0.88) * (0.65 + 0.35 * abs(faceCn));
    bodyCol = mix(bodyCol, bg * mix(vec3(0.76, 0.96, 1.00), vec3(0.72, 0.76, 0.64), turbBlend), clamp(clarityVis, 0.0, 0.74));
  }

  // Physically lit aerated whitewater foam (silvery-cool moonlight at night, never fluorescent or lavender!)
  float ndotl = max(dot(Np, L), 0.0);
  vec3 foamLight = uAmbientLight + uSunColor * uKeyIrradiance * (0.40 + 0.60 * ndotl) + localDiff * 0.45;
  vec3 foamAlbedo = mix(vec3(0.84, 0.95, 0.98), vec3(0.74, 0.77, 0.66), turbBlend * 0.55);
  bodyCol += localDiff * 0.09 * (1.0 - aeration * 0.4);

  vec3 col = mix(bodyCol, foamAlbedo * foamLight, aeration);

  // Fresnel sky catch + crisp wet GGX highlight along the curved overfall lip
  float fresnel = 0.03 + 0.97 * pow(1.0 - max(dot(Np, V), 0.0), 4.0);
  vec3 skyRefl = mix(uSkyHorizon, uSkyZenith, 0.38);
  col = mix(col, skyRefl, fresnel * 0.36 * (1.0 - aeration * 0.75) * mix(1.0, 0.55, uNightFactor));
  col += uSunColor * wlSpecGGX(Np, V, L, mix(0.11, 0.32, aeration)) * 1.95 * uSpecScale;
  col += localSpec * mix(0.55, 1.05, uNightFactor) * (1.0 - aeration * 0.5);

  if (uFreezeAmt > 0.01) {
    vec3 iceCol = mix(vec3(0.52, 0.80, 0.92), vec3(0.86, 0.95, 0.99), fFine) * foamLight;
    col = mix(col, iceCol, uFreezeAmt * 0.78);
  }

  // Seamless intake blend at top of weir notch + organic wispy feathered sides in free-fall
  float topIn = smoothstep(0.0, 0.14, s);
  float botOut = smoothstep(1.0, 0.90, s);
  float sideNoise = wlNoise(vec2(vUv.x * 7.5 + backOff, vUv.y * 2.1 - scroll * 1.05));
  float freeFall = smoothstep(0.16, 0.36, s);
  float edgeFeather = 1.0 - smoothstep(0.72 - sideNoise * 0.18, 1.00, edge);
  float sideMask = mix(1.0, edgeFeather, freeFall);
  float streamHole = smoothstep(0.18, 0.56, filaments + (1.0 - edge) * 0.30);

  float backFade = faceCn < -0.15 ? 0.50 : 1.0;
  float baseAlpha = mix(0.52, 0.86, aeration) * (0.64 + 0.36 * streamHole);
  float alpha = topIn * botOut * sideMask * backFade * baseAlpha * clamp(flowAlpha, 0.0, 1.0);
  alpha = max(alpha, topIn * botOut * sideMask * uFreezeAmt * 0.82 * clamp(flowAlpha, 0.0, 1.0));
  if (alpha < 0.015) discard;

  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const PLUNGE_DISC_VERT = /* glsl */ `
varying vec2 vUv;
varying vec3 vWPos;
void main() {
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const PLUNGE_DISC_FRAG = /* glsl */ `
uniform float uTime;
uniform float uAlpha;
uniform float uClarity;
uniform float uFreezeAmt;
uniform float uClipY;
uniform float uClipSign;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uAmbientLight;
uniform float uKeyIrradiance;
uniform vec3 uFirePos;
uniform vec3 uFireColor;
uniform float uFireInt;
uniform vec3 uLantern0Pos;
uniform float uLantern0Int;
uniform vec3 uLantern1Pos;
uniform float uLantern1Int;
uniform vec3 uLanternColor;
varying vec2 vUv;
varying vec3 vWPos;
` + GLSL_WATER_COMMON + /* glsl */ `
void main() {
  if (uClipSign != 0.0 && (vWPos.y - uClipY) * uClipSign < 0.0) discard;
  if (uAlpha <= 0.01) discard;

  float t = uTime * (1.0 - uFreezeAmt * 0.94);
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  if (r >= 1.0) discard;

  // Domain-warped organic outward-spreading lacy foam (zero periodic pinwheel!)
  vec2 dir = r > 0.001 ? p / r : vec2(0.0, 1.0);
  vec2 warp = vec2(
    wlNoise(p * 3.2 - dir * t * 1.4),
    wlNoise(WL_ROT * p * 3.4 - dir * t * 1.2 + 6.1)
  ) - 0.5;
  vec2 q = p + warp * 0.28;
  float f1 = wlFbm3(q * 4.4 - dir * t * 1.95);
  float f2 = wlNoise(WL_ROT * q * 9.2 - dir * t * 2.6 + 2.7);
  float ring = sin(r * 14.5 - t * 6.4 + f1 * 3.8) * 0.5 + 0.5;
  float lace = smoothstep(0.36, 0.78, f1 * 0.52 + f2 * 0.32 + ring * 0.28);

  float core = smoothstep(0.48, 0.08, r) * (0.38 + 0.62 * f1);
  float halo = smoothstep(0.96, 0.22, r) * lace;
  float mask = clamp(max(core, halo * 0.78) * smoothstep(1.0, 0.56, r), 0.0, 1.0);
  if (mask < 0.02) discard;

  vec3 N = vec3(0.0, 1.0, 0.0);
  vec3 V = normalize(cameraPosition - vWPos);
  vec3 L = normalize(uSunDir);
  vec3 localDiff;
  vec3 localSpec;
  wlEvalLocalLights(
    vWPos, N, V, 0.45,
    uFirePos, uFireColor, uFireInt,
    uLantern0Pos, uLantern0Int,
    uLantern1Pos, uLantern1Int,
    uLanternColor,
    localDiff, localSpec
  );
  float turbBlend = smoothstep(0.18, 0.90, 1.0 - clamp(uClarity, 0.0, 1.0));
  vec3 albedo = mix(vec3(0.88, 0.95, 0.98), vec3(0.76, 0.79, 0.68), turbBlend * 0.55);
  float fireExpose = smoothstep(-0.9, 2.2, vWPos.x) * 0.55 + 0.12;
  vec3 lit = uAmbientLight + uSunColor * uKeyIrradiance * (0.38 + 0.62 * max(L.y, 0.0)) + localDiff * 0.48 * fireExpose;
  gl_FragColor = vec4(albedo * lit, mask * uAlpha * 0.78);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const PLUNGE_CUSHION_VERT = /* glsl */ `
uniform float uTime;
uniform float uFreezeAmt;
varying vec3 vWPos;
varying vec3 vWNorm;
varying float vElev;

void main() {
  float t = uTime * (1.0 - uFreezeAmt * 0.95);
  vec3 p = position;
  float elev = clamp(p.y, 0.0, 1.0);
  vElev = elev;
  float boil = sin(p.x * 7.5 + t * 8.4) * cos(p.z * 8.2 - t * 7.6) * 0.14
             + sin(p.x * 13.0 - p.z * 11.0 + t * 12.2) * 0.06;
  p += normal * boil * elev;
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vWPos = wp.xyz;
  vWNorm = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const PLUNGE_CUSHION_FRAG = /* glsl */ `
uniform float uTime;
uniform float uAlpha;
uniform float uClarity;
uniform float uFreezeAmt;
uniform float uClipY;
uniform float uClipSign;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uAmbientLight;
uniform float uKeyIrradiance;
uniform vec3 uFirePos;
uniform vec3 uFireColor;
uniform float uFireInt;
uniform vec3 uLantern0Pos;
uniform float uLantern0Int;
uniform vec3 uLantern1Pos;
uniform float uLantern1Int;
uniform vec3 uLanternColor;
varying vec3 vWPos;
varying vec3 vWNorm;
varying float vElev;
` + GLSL_WATER_COMMON + /* glsl */ `
void main() {
  if (uClipSign != 0.0 && (vWPos.y - uClipY) * uClipSign < 0.0) discard;
  if (uAlpha <= 0.01) discard;

  float t = uTime * (1.0 - uFreezeAmt * 0.95);
  vec3 N = normalize(vWNorm);
  vec3 V = normalize(cameraPosition - vWPos);
  vec3 L = normalize(uSunDir);

  float n = wlFbm3(vWPos.xz * 4.2 + vec2(0.0, -t * 2.1) + vWPos.y * 2.2);
  float rimSoft = pow(clamp(abs(dot(N, V)), 0.0, 1.0), 0.75);
  float baseFade = smoothstep(0.02, 0.34, vElev);
  float mask = smoothstep(0.24, 0.72, n + 0.25 * (1.0 - vElev)) * rimSoft * baseFade;
  if (mask < 0.02) discard;

  vec3 localDiff;
  vec3 localSpec;
  wlEvalLocalLights(
    vWPos, N, V, 0.5,
    uFirePos, uFireColor, uFireInt,
    uLantern0Pos, uLantern0Int,
    uLantern1Pos, uLantern1Int,
    uLanternColor,
    localDiff, localSpec
  );
  float turbBlend = smoothstep(0.18, 0.90, 1.0 - clamp(uClarity, 0.0, 1.0));
  vec3 albedo = mix(vec3(0.90, 0.96, 0.99), vec3(0.78, 0.80, 0.70), turbBlend * 0.55);
  float ndl = 0.42 + 0.58 * max(dot(N, L), 0.0);
  float fireExpose = smoothstep(-0.9, 2.2, vWPos.x) * 0.55 + 0.12;
  vec3 lit = uAmbientLight + uSunColor * uKeyIrradiance * ndl + localDiff * 0.52 * fireExpose;
  gl_FragColor = vec4(albedo * lit, mask * uAlpha * 0.74);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const CUTAWAY_SLAB_VERT = /* glsl */ `
varying vec3 vWPos;
varying vec2 vUv;
void main() {
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const CUTAWAY_SLAB_FRAG = /* glsl */ `
uniform float uTime;
uniform float uClarity;
uniform float uFreezeAmt;
uniform float uKeyIrradiance;
uniform float uLightLevel;
uniform vec3 uAmbientLight;
uniform vec3 uShallowScatter;
uniform vec3 uDeepScatter;
uniform vec3 uSunColor;
varying vec3 vWPos;
varying vec2 vUv;

void main() {
  float c = clamp(uClarity, 0.0, 1.0);
  float turbBlend = smoothstep(0.18, 0.90, 1.0 - c);
  float lit = max(uLightLevel, 0.08);
  vec3 sc = mix(uShallowScatter * 1.02, vec3(0.20, 0.24, 0.11) * lit, turbBlend);
  vec3 dc = mix(uDeepScatter * 0.92, vec3(0.055, 0.072, 0.036) * lit, turbBlend);
  float depth = clamp(-vWPos.y / 6.8, 0.0, 1.0);
  vec3 col = mix(sc, dc, pow(depth, 0.78));

  float ray = sin(vWPos.x * 1.65 + vWPos.y * 0.75 + uTime * 1.1) * 0.5 + 0.5;
  ray = pow(ray, 3.0) * (1.0 - depth) * 0.22 * uKeyIrradiance * pow(c, 1.4);
  col += uSunColor * ray;

  float meniscus = smoothstep(0.955, 0.995, vUv.y);
  vec3 menLight = uAmbientLight + uSunColor * uKeyIrradiance * 0.65;
  col += mix(vec3(0.65, 0.92, 0.96), vec3(0.76, 0.78, 0.66), turbBlend) * menLight * meniscus * 0.72;

  if (uFreezeAmt > 0.01) {
    float iceRim = smoothstep(0.88, 0.99, vUv.y);
    col = mix(col, vec3(0.82, 0.94, 0.99) * menLight, iceRim * uFreezeAmt * 0.85);
  }

  float alpha = mix(0.22, 0.56, pow(depth, 0.65)) * mix(2.05, 0.68, c);
  alpha = max(alpha, meniscus * 0.82);
  gl_FragColor = vec4(col, clamp(alpha, 0.14, 0.90));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const GODRAY_VERT = /* glsl */ `
varying vec2 vUv;
varying vec3 vNormalV;
varying vec3 vViewDir;
void main() {
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vNormalV = normalize(normalMatrix * normal);
  vViewDir = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}
`;

const GODRAY_FRAG = /* glsl */ `
uniform float uTime;
uniform float uIntensity;
uniform vec3 uColor;
varying vec2 vUv;
varying vec3 vNormalV;
varying vec3 vViewDir;

void main() {
  float edge = pow(abs(dot(vNormalV, vViewDir)), 1.65);
  float vertical = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.78, vUv.y);
  float shimmer = 0.65 + 0.35 * sin(vUv.x * 12.566 + uTime * 1.35 + vUv.y * 4.0);
  float alpha = edge * vertical * shimmer * uIntensity;
  gl_FragColor = vec4(uColor * alpha, alpha);
}
`;

/* ============================================================================
 * SHARED TERRAIN / RUIN MATERIAL (WITH CAUSTICS, WETNESS & CLIP PLANE)
 * ========================================================================== */

function createSharedSurfaceUniforms(wetTexture, envUniforms) {
  return {
    uTime: envUniforms.uTime,
    uLagoonY: { value: LAGOON_Y },
    uCausticsOn: { value: 1.0 },
    uCausticScale: envUniforms.uCausticScale,
    uClarity: envUniforms.uClarity,
    uSunDir: envUniforms.uSunDir,
    uSunColor: envUniforms.uSunColor,
    uAmbientLight: envUniforms.uAmbientLight,
    uKeyIrradiance: envUniforms.uKeyIrradiance,
    uFirePos: envUniforms.uFirePos,
    uFireColor: envUniforms.uFireColor,
    uFireInt: envUniforms.uFireInt,
    uLantern0Pos: envUniforms.uLantern0Pos,
    uLantern0Int: envUniforms.uLantern0Int,
    uLantern1Pos: envUniforms.uLantern1Pos,
    uLantern1Int: envUniforms.uLantern1Int,
    uLanternColor: envUniforms.uLanternColor,
    uUpperWaterY: { value: 4.55 },
    uMidWaterY: { value: 2.48 },
    uUpperWaterAmt: { value: 1.0 },
    uMidWaterAmt: { value: 1.0 },
    uClipY: { value: LAGOON_Y },
    uClipSign: { value: 0.0 },
    uWetMap: { value: wetTexture },
    uWetBounds: { value: new THREE.Vector4(OX, OZ, 1 / GX, 1 / GZ) },
    uWetYRange: { value: new THREE.Vector2(OY, 1 / GY) },
    uWetEnabled: { value: 1.0 },
    uFreezeAmt: { value: 0.0 },
  };
}

function patchStandardMaterial(mat, shared, _key) {
  mat.customProgramCacheKey = () => 'water-lab-std-v2';
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vWlPos;
        varying vec3 vWlNorm;`
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vec4 wlWp = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          wlWp = instanceMatrix * wlWp;
        #endif
        wlWp = modelMatrix * wlWp;
        vWlPos = wlWp.xyz;
        vec3 wlOn = objectNormal;
        #ifdef USE_INSTANCING
          wlOn = mat3(instanceMatrix) * wlOn;
        #endif
        vWlNorm = normalize(mat3(modelMatrix) * wlOn);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform float uLagoonY;
        uniform float uCausticsOn;
        uniform float uCausticScale;
        uniform float uClarity;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform vec3 uFirePos;
        uniform vec3 uFireColor;
        uniform float uFireInt;
        uniform vec3 uLantern0Pos;
        uniform float uLantern0Int;
        uniform vec3 uLantern1Pos;
        uniform float uLantern1Int;
        uniform vec3 uLanternColor;
        uniform float uUpperWaterY;
        uniform float uMidWaterY;
        uniform float uUpperWaterAmt;
        uniform float uMidWaterAmt;
        uniform float uClipY;
        uniform float uClipSign;
        uniform sampler2D uWetMap;
        uniform vec4 uWetBounds;
        uniform vec2 uWetYRange;
        uniform float uWetEnabled;
        uniform float uFreezeAmt;
        varying vec3 vWlPos;
        varying vec3 vWlNorm;

        vec2 wlStdHash22(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.xx + p3.yz) * p3.zy);
        }

        float wlCausticCell(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          float md = 8.0;
          float md2 = 8.0;
          for (int y = -1; y <= 1; y++) {
            for (int x = -1; x <= 1; x++) {
              vec2 g = vec2(float(x), float(y));
              vec2 o = wlStdHash22(i + g);
              o = 0.5 + 0.42 * sin(uTime * 1.45 + 6.2831 * o);
              vec2 r = g + o - f;
              float d = dot(r, r);
              if (d < md) { md2 = md; md = d; }
              else if (d < md2) { md2 = d; }
            }
          }
          return 1.0 - smoothstep(0.0, 0.22, sqrt(md2) - sqrt(md));
        }

        float wlSampleWet() {
          if (uWetEnabled < 0.5) return 0.0;
          float shoreWet = smoothstep(0.42, -0.05, vWlPos.y - uLagoonY) * step(-7.5, vWlPos.y);
          vec2 wuv = (vWlPos.xz - uWetBounds.xy) * uWetBounds.zw;
          float dynWet = 0.0;
          if (wuv.x >= 0.0 && wuv.x <= 1.0 && wuv.y >= 0.0 && wuv.y <= 1.0) {
            vec2 ws = texture2D(uWetMap, wuv).rg;
            float maxY = uWetYRange.x + ws.g / uWetYRange.y;
            float belowMax = smoothstep(maxY + 0.35, maxY - 0.15, vWlPos.y);
            dynWet = ws.r * belowMax;
          }
          return clamp(max(shoreWet, dynWet), 0.0, 1.0);
        }`
      )
      .replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
        if (uClipSign != 0.0 && (vWlPos.y - uClipY) * uClipSign < 0.0) discard;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float wlWetAmt = wlSampleWet();
        diffuseColor.rgb *= mix(1.0, 0.56, wlWetAmt);
        if (vWlPos.y < uLagoonY - 0.1 && uCausticsOn > 0.1) {
          float subD = clamp((uLagoonY - vWlPos.y) / 6.5, 0.0, 1.0);
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.68, 0.92, 0.96), subD * 0.42);
        }`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.18, wlSampleWet());`
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        if (uCausticsOn > 0.01) {
          float clar = clamp(uClarity, 0.0, 1.0);
          float clarFade = pow(clar, 1.65);
          float subExt = mix(2.25, 0.15, clar);
          float basinMask = 0.0;
          float sub = 0.0;
          float cFreq = 0.95;

          // Lower lagoon
          if (vWlPos.y < uLagoonY + 0.04) {
            float inLagoon = smoothstep(-1.3, -0.8, vWlPos.z) * smoothstep(10.5, 10.0, vWlPos.z)
                           * smoothstep(-11.3, -10.8, vWlPos.x) * smoothstep(11.3, 10.8, vWlPos.x);
            if (inLagoon > 0.01) {
              sub = max(0.0, uLagoonY - vWlPos.y);
              basinMask = smoothstep(0.0, 0.14, sub) * inLagoon;
            }
          }
          // Mid weir basin
          else if (uMidWaterAmt > 0.02 && vWlPos.y > 1.88 && vWlPos.y < uMidWaterY + 0.04) {
            float inMid = smoothstep(-3.08, -2.92, vWlPos.x) * smoothstep(3.08, 2.92, vWlPos.x)
                        * smoothstep(-5.08, -4.92, vWlPos.z) * smoothstep(-0.98, -1.12, vWlPos.z);
            if (inMid > 0.01) {
              sub = max(0.0, uMidWaterY - vWlPos.y);
              basinMask = smoothstep(0.0, 0.06, sub) * inMid * uMidWaterAmt * 0.72;
              cFreq = 1.45;
            }
          }
          // Upper spring basin
          else if (uUpperWaterAmt > 0.02 && vWlPos.y > 3.88 && vWlPos.y < uUpperWaterY + 0.04) {
            float inUp = smoothstep(-3.08, -2.92, vWlPos.x) * smoothstep(3.08, 2.92, vWlPos.x)
                       * smoothstep(-10.08, -9.92, vWlPos.z) * smoothstep(-4.98, -5.12, vWlPos.z);
            if (inUp > 0.01) {
              sub = max(0.0, uUpperWaterY - vWlPos.y);
              basinMask = smoothstep(0.0, 0.06, sub) * inUp * uUpperWaterAmt * 0.72;
              cFreq = 1.45;
            }
          }

          float mask = basinMask * exp(-sub * subExt) * clarFade;
          if (mask > 0.004) {
            vec2 proj = vWlPos.xz + uSunDir.xz * (sub / max(0.35, abs(uSunDir.y))) * 0.42;
            vec3 wn = normalize(vWlNorm);
            float upFace = pow(clamp(dot(wn, vec3(0.0, 1.0, 0.0)), 0.0, 1.0), 1.25);
            vec2 sideProj = proj + vec2(vWlPos.y * 0.55 + sin(vWlPos.y * 2.2 + uTime) * 0.18, vWlPos.y * 0.35) * (1.0 - upFace);
            float c1 = wlCausticCell(sideProj * cFreq + vec2(uTime * 0.22, -uTime * 0.16));
            float c2 = wlCausticCell(sideProj * (cFreq * 1.44) - vec2(uTime * 0.18, uTime * 0.24) + 3.7);
            float caust = pow(clamp(c1 * 0.6 + c2 * 0.55, 0.0, 1.0), 1.65);
            float facing = upFace + (1.0 - upFace) * 0.18;
            float sunElev = clamp(uSunDir.y * 1.25, 0.15, 1.0);
            float keyStr = uCausticsOn * uCausticScale * mask * facing * sunElev * (1.0 - uFreezeAmt * 0.65) * 1.02;
            reflectedLight.directDiffuse += mix(vec3(0.45, 0.90, 0.98), uSunColor, 0.48) * caust * keyStr;

            // Subtle warm local caustics cast by floating lanterns & nearby campfire (visible on moonlit nights!)
            vec3 localCaust = vec3(0.0);
            if (uLantern0Int > 0.01) {
              vec3 dv = uLantern0Pos - vWlPos;
              float att = uLantern0Int / (1.0 + dot(dv, dv) * 0.55);
              localCaust += uLanternColor * att * 0.32;
            }
            if (uLantern1Int > 0.01) {
              vec3 dv = uLantern1Pos - vWlPos;
              float att = uLantern1Int / (1.0 + dot(dv, dv) * 0.55);
              localCaust += uLanternColor * att * 0.32;
            }
            if (uFireInt > 0.01) {
              vec3 dv = uFirePos - vWlPos;
              float att = uFireInt / (1.0 + dot(dv, dv) * 0.26);
              localCaust += uFireColor * att * 0.14;
            }
            reflectedLight.directDiffuse += localCaust * caust * mask * facing * (1.0 - uFreezeAmt * 0.65);
          }
        }`
      );
  };
  return mat;
}

/* ============================================================================
 * PARTICLE POOLS (SOFT FBM MIST/STEAM + FINE DROPLETS/EMBERS)
 * ========================================================================== */

function createSoftDropletTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.48)');
  g.addColorStop(0.72, 'rgba(255,255,255,0.10)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createMistCloudTexture() {
  const sz = 128;
  const c = document.createElement('canvas');
  c.width = sz;
  c.height = sz;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(sz, sz);
  const data = img.data;
  const vNoise = (x, y) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash3(ix, iy, 19);
    const b = hash3(ix + 1, iy, 19);
    const cc = hash3(ix, iy + 1, 19);
    const d = hash3(ix + 1, iy + 1, 19);
    return lerp(lerp(a, b, ux), lerp(cc, d, ux), uy);
  };
  for (let py = 0; py < sz; py += 1) {
    const ny = (py / (sz - 1)) * 2 - 1;
    for (let px = 0; px < sz; px += 1) {
      const nx = (px / (sz - 1)) * 2 - 1;
      const r = Math.hypot(nx, ny);
      const radial = Math.max(0, 1 - r);
      const falloff = radial * radial * radial;
      // 4-octave rotated wispy FBM so mist reads as soft vapor, never a round dot
      let n = 0;
      let amp = 0.52;
      let ux = nx * 2.1 + 3.4;
      let uy = ny * 2.1 + 7.1;
      for (let o = 0; o < 4; o += 1) {
        n += vNoise(ux, uy) * amp;
        const rx = ux * 0.8 - uy * 0.6;
        const ry = ux * 0.6 + uy * 0.8;
        ux = rx * 2.05 + 5.3;
        uy = ry * 2.05 + 2.9;
        amp *= 0.5;
      }
      const wisp = clamp((n - 0.18) * 1.45, 0, 1);
      const alpha = clamp(falloff * (0.35 + 0.85 * wisp), 0, 1);
      const o = (py * sz + px) * 4;
      data[o] = 255;
      data[o + 1] = 255;
      data[o + 2] = 255;
      data[o + 3] = Math.round(alpha * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

class MistParticleSystem {
  constructor(maxCount, texture, envUniforms) {
    this.max = maxCount;
    this.pos = new Float32Array(maxCount * 3);
    this.vel = new Float32Array(maxCount * 3);
    this.col = new Float32Array(maxCount * 3);
    this.size = new Float32Array(maxCount);
    this.alpha = new Float32Array(maxCount);
    this.baseAlpha = new Float32Array(maxCount);
    this.rot = new Float32Array(maxCount);
    this.rotVel = new Float32Array(maxCount);
    this.growRate = new Float32Array(maxCount);
    this.dragRate = new Float32Array(maxCount);
    this.life = new Float32Array(maxCount);
    this.maxLife = new Float32Array(maxCount);
    this.cursor = 0;

    for (let i = 0; i < maxCount; i += 1) {
      this.pos[i * 3 + 1] = -999;
      this.life[i] = 0;
    }

    const geo = new THREE.BufferGeometry();
    this.posAttr = new THREE.BufferAttribute(this.pos, 3);
    this.colAttr = new THREE.BufferAttribute(this.col, 3);
    this.sizeAttr = new THREE.BufferAttribute(this.size, 1);
    this.alphaAttr = new THREE.BufferAttribute(this.alpha, 1);
    this.rotAttr = new THREE.BufferAttribute(this.rot, 1);
    this.posAttr.setUsage(THREE.DynamicDrawUsage);
    this.colAttr.setUsage(THREE.DynamicDrawUsage);
    this.sizeAttr.setUsage(THREE.DynamicDrawUsage);
    this.alphaAttr.setUsage(THREE.DynamicDrawUsage);
    this.rotAttr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', this.posAttr);
    geo.setAttribute('color', this.colAttr);
    geo.setAttribute('aSize', this.sizeAttr);
    geo.setAttribute('aAlpha', this.alphaAttr);
    geo.setAttribute('aRot', this.rotAttr);

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: texture },
        uClipY: { value: LAGOON_Y },
        uClipSign: { value: 0.0 },
        uAmbientLight: envUniforms.uAmbientLight,
        uSunColor: envUniforms.uSunColor,
        uKeyIrradiance: envUniforms.uKeyIrradiance,
        uFirePos: envUniforms.uFirePos,
        uFireColor: envUniforms.uFireColor,
        uFireInt: envUniforms.uFireInt,
        uLantern0Pos: envUniforms.uLantern0Pos,
        uLantern0Int: envUniforms.uLantern0Int,
        uLanternColor: envUniforms.uLanternColor,
        uNightFactor: envUniforms.uNightFactor,
      },
      vertexShader: /* glsl */ `
        attribute float aSize;
        attribute float aAlpha;
        attribute float aRot;
        varying vec3 vColor;
        varying vec3 vWPos;
        varying float vAlpha;
        varying float vRot;
        void main() {
          vColor = color;
          vAlpha = aAlpha;
          vRot = aRot;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWPos = wp.xyz;
          vec4 mv = viewMatrix * wp;
          gl_PointSize = clamp(aSize * (340.0 / max(1.2, -mv.z)), 0.0, 148.0);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap;
        uniform float uClipY;
        uniform float uClipSign;
        uniform vec3 uAmbientLight;
        uniform vec3 uSunColor;
        uniform float uKeyIrradiance;
        uniform vec3 uFirePos;
        uniform vec3 uFireColor;
        uniform float uFireInt;
        uniform vec3 uLantern0Pos;
        uniform float uLantern0Int;
        uniform vec3 uLanternColor;
        uniform float uNightFactor;
        varying vec3 vColor;
        varying vec3 vWPos;
        varying float vAlpha;
        varying float vRot;
        void main() {
          if (vAlpha <= 0.004) discard;
          if (uClipSign != 0.0 && (vWPos.y - uClipY) * uClipSign < 0.0) discard;
          vec2 uv = gl_PointCoord - 0.5;
          float cs = cos(vRot);
          float sn = sin(vRot);
          vec2 ruv = vec2(uv.x * cs - uv.y * sn, uv.x * sn + uv.y * cs) + 0.5;
          float mask = texture2D(uMap, clamp(ruv, 0.0, 1.0)).a;
          float a = mask * vAlpha;
          if (a < 0.006) discard;
          // Physically shade mist by environment & warm nearby campfire/lantern (crisp soft vapor by day, dark blue-gray at night!)
          vec3 lit = uAmbientLight * 1.02 + uSunColor * uKeyIrradiance * 0.62;
          if (uFireInt > 0.01) {
            vec3 df = uFirePos - vWPos;
            float att = uFireInt / (1.0 + dot(df, df) * 0.30);
            float expose = smoothstep(-1.0, 2.5, vWPos.x) * 0.65 + 0.10;
            lit += uFireColor * att * 0.48 * expose;
          }
          if (uLantern0Int > 0.01) {
            vec3 dl = uLantern0Pos - vWPos;
            float att = uLantern0Int / (1.0 + dot(dl, dl) * 0.52);
            lit += uLanternColor * att * 0.42;
          }
          vec3 col = vColor * lit;
          float nightDim = mix(1.0, 0.46, uNightFactor);
          gl_FragColor = vec4(col, a * nightDim);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      transparent: true,
      depthWrite: false,
      vertexColors: true,
      blending: THREE.NormalBlending,
    });

    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 12;
    this.material = mat;
    this.geometry = geo;
  }

  spawn(x, y, z, vx, vy, vz, r, g, b, sz, lifeSec, peakAlpha = 0.24, growRate = 0.55, dragRate = 1.6) {
    const i = this.cursor;
    this.cursor = (this.cursor + 1) % this.max;
    const o = i * 3;
    this.pos[o] = x; this.pos[o + 1] = y; this.pos[o + 2] = z;
    this.vel[o] = vx; this.vel[o + 1] = vy; this.vel[o + 2] = vz;
    this.col[o] = r; this.col[o + 1] = g; this.col[o + 2] = b;
    this.size[i] = sz;
    this.alpha[i] = 0;
    this.baseAlpha[i] = peakAlpha;
    this.rot[i] = Math.random() * Math.PI * 2;
    this.rotVel[i] = (Math.random() - 0.5) * 0.55;
    this.growRate[i] = growRate;
    this.dragRate[i] = dragRate;
    this.life[i] = lifeSec;
    this.maxLife[i] = lifeSec;
  }

  update(dt) {
    const { pos, vel, size, alpha, baseAlpha, rot, rotVel, growRate, dragRate, life, maxLife, max } = this;
    for (let i = 0; i < max; i += 1) {
      if (life[i] <= 0) continue;
      life[i] -= dt;
      const o = i * 3;
      if (life[i] <= 0) {
        pos[o + 1] = -999;
        size[i] = 0;
        alpha[i] = 0;
        continue;
      }
      const drag = Math.exp(-dragRate[i] * dt);
      vel[o] *= drag;
      vel[o + 1] *= drag;
      vel[o + 2] *= drag;
      pos[o] += vel[o] * dt;
      pos[o + 1] += vel[o + 1] * dt;
      pos[o + 2] += vel[o + 2] * dt;
      rot[i] += rotVel[i] * dt;
      size[i] += growRate[i] * dt;
      const age = 1.0 - life[i] / maxLife[i];
      // Smooth ease-in over first 22%, gentle fade-out over remaining 78%
      const fadeIn = clamp(age / 0.22, 0, 1);
      const fadeOut = clamp((1.0 - age) / 0.78, 0, 1);
      alpha[i] = baseAlpha[i] * (fadeIn * fadeIn * (3 - 2 * fadeIn)) * (fadeOut * fadeOut);
    }
    this.posAttr.needsUpdate = true;
    this.colAttr.needsUpdate = true;
    this.sizeAttr.needsUpdate = true;
    this.alphaAttr.needsUpdate = true;
    this.rotAttr.needsUpdate = true;
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}

class SprayParticleSystem {
  constructor(maxCount, texture, envUniforms) {
    this.max = maxCount;
    this.pos = new Float32Array(maxCount * 3);
    this.vel = new Float32Array(maxCount * 3);
    this.col = new Float32Array(maxCount * 3);
    this.size = new Float32Array(maxCount);
    this.alpha = new Float32Array(maxCount);
    this.emissive = new Float32Array(maxCount);
    this.life = new Float32Array(maxCount);
    this.maxLife = new Float32Array(maxCount);
    this.gravity = new Float32Array(maxCount);
    this.cursor = 0;

    for (let i = 0; i < maxCount; i += 1) {
      this.pos[i * 3 + 1] = -999;
      this.life[i] = 0;
    }

    const geo = new THREE.BufferGeometry();
    this.posAttr = new THREE.BufferAttribute(this.pos, 3);
    this.colAttr = new THREE.BufferAttribute(this.col, 3);
    this.sizeAttr = new THREE.BufferAttribute(this.size, 1);
    this.alphaAttr = new THREE.BufferAttribute(this.alpha, 1);
    this.emissiveAttr = new THREE.BufferAttribute(this.emissive, 1);
    this.posAttr.setUsage(THREE.DynamicDrawUsage);
    this.colAttr.setUsage(THREE.DynamicDrawUsage);
    this.sizeAttr.setUsage(THREE.DynamicDrawUsage);
    this.alphaAttr.setUsage(THREE.DynamicDrawUsage);
    this.emissiveAttr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', this.posAttr);
    geo.setAttribute('color', this.colAttr);
    geo.setAttribute('aSize', this.sizeAttr);
    geo.setAttribute('aAlpha', this.alphaAttr);
    geo.setAttribute('aEmissive', this.emissiveAttr);

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: texture },
        uClipY: { value: LAGOON_Y },
        uClipSign: { value: 0.0 },
        uAmbientLight: envUniforms.uAmbientLight,
        uSunColor: envUniforms.uSunColor,
        uKeyIrradiance: envUniforms.uKeyIrradiance,
        uFirePos: envUniforms.uFirePos,
        uFireColor: envUniforms.uFireColor,
        uFireInt: envUniforms.uFireInt,
      },
      vertexShader: /* glsl */ `
        attribute float aSize;
        attribute float aAlpha;
        attribute float aEmissive;
        varying vec3 vColor;
        varying vec3 vWPos;
        varying float vAlpha;
        varying float vEmissive;
        void main() {
          vColor = color;
          vAlpha = aAlpha;
          vEmissive = aEmissive;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWPos = wp.xyz;
          vec4 mv = viewMatrix * wp;
          gl_PointSize = clamp(aSize * (220.0 / max(1.0, -mv.z)), 0.0, 14.0);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap;
        uniform float uClipY;
        uniform float uClipSign;
        uniform vec3 uAmbientLight;
        uniform vec3 uSunColor;
        uniform float uKeyIrradiance;
        uniform vec3 uFirePos;
        uniform vec3 uFireColor;
        uniform float uFireInt;
        varying vec3 vColor;
        varying vec3 vWPos;
        varying float vAlpha;
        varying float vEmissive;
        void main() {
          if (vAlpha <= 0.01) discard;
          if (uClipSign != 0.0 && (vWPos.y - uClipY) * uClipSign < 0.0) discard;
          vec4 t = texture2D(uMap, gl_PointCoord);
          float a = t.a * vAlpha;
          if (a < 0.02) discard;
          vec3 lit = uAmbientLight + uSunColor * uKeyIrradiance * 0.65;
          if (uFireInt > 0.01) {
            vec3 df = uFirePos - vWPos;
            lit += uFireColor * (uFireInt / (1.0 + dot(df, df) * 0.25)) * 0.7;
          }
          vec3 col = mix(vColor * lit, vColor * 1.35, vEmissive);
          gl_FragColor = vec4(col, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      transparent: true,
      depthWrite: false,
      vertexColors: true,
      blending: THREE.NormalBlending,
    });

    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 14;
    this.material = mat;
    this.geometry = geo;
  }

  spawn(x, y, z, vx, vy, vz, r, g, b, sz, lifeSec, grav = -10.2, isEmissive = 0.0) {
    const i = this.cursor;
    this.cursor = (this.cursor + 1) % this.max;
    const o = i * 3;
    this.pos[o] = x; this.pos[o + 1] = y; this.pos[o + 2] = z;
    this.vel[o] = vx; this.vel[o + 1] = vy; this.vel[o + 2] = vz;
    this.col[o] = r; this.col[o + 1] = g; this.col[o + 2] = b;
    this.size[i] = sz;
    this.alpha[i] = isEmissive > 0.5 ? 0.92 : 0.62;
    this.emissive[i] = isEmissive;
    this.life[i] = lifeSec;
    this.maxLife[i] = lifeSec;
    this.gravity[i] = grav;
  }

  update(dt, getSurfaceY = null) {
    const { pos, vel, size, alpha, emissive, life, maxLife, gravity, max } = this;
    for (let i = 0; i < max; i += 1) {
      if (life[i] <= 0) continue;
      life[i] -= dt;
      const o = i * 3;
      if (life[i] <= 0) {
        pos[o + 1] = -999;
        size[i] = 0;
        alpha[i] = 0;
        continue;
      }
      vel[o + 1] += gravity[i] * dt;
      pos[o] += vel[o] * dt;
      pos[o + 1] += vel[o + 1] * dt;
      pos[o + 2] += vel[o + 2] * dt;
      // Physical collision of falling water droplets against terrain/water surface
      if (getSurfaceY && emissive[i] < 0.5 && gravity[i] < 0 && vel[o + 1] < 0) {
        const surfY = getSurfaceY(pos[o], pos[o + 2]);
        if (pos[o + 1] <= surfY) {
          life[i] = 0;
          pos[o + 1] = -999;
          size[i] = 0;
          alpha[i] = 0;
          continue;
        }
      }
      const frac = clamp(life[i] / maxLife[i], 0, 1);
      alpha[i] = (emissive[i] > 0.5 ? 0.92 : 0.58) * frac * frac;
      size[i] *= Math.max(0.90, 0.992 - (1 - frac) * 0.03);
    }
    this.posAttr.needsUpdate = true;
    this.colAttr.needsUpdate = true;
    this.sizeAttr.needsUpdate = true;
    this.alphaAttr.needsUpdate = true;
    this.emissiveAttr.needsUpdate = true;
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}

/* ============================================================================
 * DYNAMIC PHYSICS-DRIVEN WATERFALL FIELD (SINGLE DRAW CALL + PLUNGE POOL)
 * ========================================================================== */

class DynamicWaterfallField {
  constructor(sharedLightBindings, rtUniforms, clipYUniform, clipSignUniform) {
    this.maxRibbons = 12;
    this.segLen = 26;
    this.segRing = 20;
    const vertsPerRibbon = (this.segLen + 1) * (this.segRing + 1);
    const trisPerRibbon = this.segLen * this.segRing * 2;
    this.vertsPerRibbon = vertsPerRibbon;
    this.trisPerRibbon = trisPerRibbon;

    const maxVerts = this.maxRibbons * vertsPerRibbon;
    const maxIdx = this.maxRibbons * trisPerRibbon * 3;
    this.posArr = new Float32Array(maxVerts * 3);
    this.normArr = new Float32Array(maxVerts * 3);
    this.uvArr = new Float32Array(maxVerts * 2);
    this.metaArr = new Float32Array(maxVerts * 4);
    this.flowArr = new Float32Array(maxVerts * 2);
    this.idxArr = new Uint32Array(maxIdx);

    const ringStride = this.segRing + 1;
    let ii = 0;
    for (let r = 0; r < this.maxRibbons; r += 1) {
      const vBase = r * vertsPerRibbon;
      for (let i = 0; i < this.segLen; i += 1) {
        for (let j = 0; j < this.segRing; j += 1) {
          const a = vBase + i * ringStride + j;
          const b = a + 1;
          const c = a + ringStride;
          const d = c + 1;
          this.idxArr[ii] = a; this.idxArr[ii + 1] = b; this.idxArr[ii + 2] = d;
          this.idxArr[ii + 3] = a; this.idxArr[ii + 4] = d; this.idxArr[ii + 5] = c;
          ii += 6;
        }
      }
    }

    this.geometry = new THREE.BufferGeometry();
    this.posAttr = new THREE.BufferAttribute(this.posArr, 3);
    this.normAttr = new THREE.BufferAttribute(this.normArr, 3);
    this.uvAttr = new THREE.BufferAttribute(this.uvArr, 2);
    this.metaAttr = new THREE.BufferAttribute(this.metaArr, 4);
    this.flowAttr = new THREE.BufferAttribute(this.flowArr, 2);
    this.posAttr.setUsage(THREE.DynamicDrawUsage);
    this.normAttr.setUsage(THREE.DynamicDrawUsage);
    this.uvAttr.setUsage(THREE.DynamicDrawUsage);
    this.metaAttr.setUsage(THREE.DynamicDrawUsage);
    this.flowAttr.setUsage(THREE.DynamicDrawUsage);
    this.geometry.setAttribute('position', this.posAttr);
    this.geometry.setAttribute('normal', this.normAttr);
    this.geometry.setAttribute('uv', this.uvAttr);
    this.geometry.setAttribute('aWfMeta', this.metaAttr);
    this.geometry.setAttribute('aWfFlow', this.flowAttr);
    this.geometry.setIndex(new THREE.BufferAttribute(this.idxArr, 1));
    this.geometry.setDrawRange(0, 0);

    this.material = new THREE.ShaderMaterial({
      uniforms: {
        ...sharedLightBindings,
        uFreezeAmt: { value: 0 },
        uBoilAmt: { value: 0 },
        uHasRefract: rtUniforms.uHasRefract,
        uResolution: rtUniforms.uResolution,
        uSceneColor: rtUniforms.uSceneColor,
        uSceneDepth: rtUniforms.uSceneDepth,
        uClipY: clipYUniform,
        uClipSign: clipSignUniform,
      },
      vertexShader: WATERFALL_VERT,
      fragmentShader: WATERFALL_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
    });

    this.group = new THREE.Group();
    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.mesh.renderOrder = 7;
    this.mesh.frustumCulled = false;
    this.group.add(this.mesh);

    // Dynamic pool of multi-layer 3D plunge foam collars (lacy disc + churning boil cushion)
    this.maxCollars = 8;
    this.collars = [];
    const discGeo = new THREE.PlaneGeometry(2.0, 2.0, 1, 1);
    discGeo.rotateX(-Math.PI / 2);
    const cushionGeo = new THREE.SphereGeometry(1.0, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.52);
    for (let i = 0; i < this.maxCollars; i += 1) {
      const discMat = new THREE.ShaderMaterial({
        uniforms: {
          ...sharedLightBindings,
          uAlpha: { value: 0 },
          uFreezeAmt: this.material.uniforms.uFreezeAmt,
          uClipY: clipYUniform,
          uClipSign: clipSignUniform,
        },
        vertexShader: PLUNGE_DISC_VERT,
        fragmentShader: PLUNGE_DISC_FRAG,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const cushionMat = new THREE.ShaderMaterial({
        uniforms: {
          ...sharedLightBindings,
          uAlpha: { value: 0 },
          uFreezeAmt: this.material.uniforms.uFreezeAmt,
          uClipY: clipYUniform,
          uClipSign: clipSignUniform,
        },
        vertexShader: PLUNGE_CUSHION_VERT,
        fragmentShader: PLUNGE_CUSHION_FRAG,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const g = new THREE.Group();
      const disc = new THREE.Mesh(discGeo, discMat);
      disc.position.y = 0.025;
      disc.renderOrder = 8;
      const cushion = new THREE.Mesh(cushionGeo, cushionMat);
      cushion.position.y = -0.02;
      cushion.renderOrder = 8;
      g.add(disc, cushion);
      g.visible = false;
      this.group.add(g);
      this.collars.push({ group: g, disc, cushion, discMat, cushionMat });
    }

    // Persistent smoothed ribbon list (enables fluid narrowing/cutoff when dams or gates change)
    this.activeRibbons = [];
    this._spine = [];
  }

  clear() {
    this.activeRibbons.length = 0;
    this.geometry.setDrawRange(0, 0);
    for (let i = 0; i < this.collars.length; i += 1) {
      this.collars[i].group.visible = false;
    }
  }

  update(detected, dt, instant = false) {
    const smoothK = instant ? 1.0 : 1.0 - Math.exp(-8.5 * dt);
    const fadeOutK = instant ? 1.0 : 1.0 - Math.exp(-7.2 * dt);
    const matched = new Set();

    // Match each detected ribbon to an overlapping existing ribbon on the same spill plane
    for (let i = 0; i < detected.length; i += 1) {
      const d = detected[i];
      let best = null;
      let bestOverlap = 0;
      for (let j = 0; j < this.activeRibbons.length; j += 1) {
        if (matched.has(j)) continue;
        const r = this.activeRibbons[j];
        if (r.planeKey !== d.planeKey) continue;
        const ov = Math.min(r.spanMax, d.spanMax) - Math.max(r.spanMin, d.spanMin);
        if (ov > bestOverlap) {
          bestOverlap = ov;
          best = j;
        }
      }
      const targetAlpha = clamp(0.28 + d.qNorm * 0.72, 0.25, 0.96);
      if (best !== null) {
        matched.add(best);
        const r = this.activeRibbons[best];
        r.spanMin = d.spanMin;
        r.spanMax = d.spanMax;
        r.width = lerp(r.width, d.width, smoothK);
        r.lipX = lerp(r.lipX, d.lipX, smoothK);
        r.lipZ = lerp(r.lipZ, d.lipZ, smoothK);
        r.yFloor = lerp(r.yFloor, d.yFloor, smoothK);
        r.yLand = lerp(r.yLand, d.yLand, smoothK);
        r.yBottom = lerp(r.yBottom, d.yBottom, smoothK);
        r.v0 = lerp(r.v0, d.v0, smoothK);
        r.thick0 = lerp(r.thick0, d.thick0, smoothK);
        r.qNorm = lerp(r.qNorm, d.qNorm, smoothK);
        r.impactSpeed = lerp(r.impactSpeed, d.impactSpeed, smoothK);
        r.landX = lerp(r.landX, d.landX, smoothK);
        r.landZ = lerp(r.landZ, d.landZ, smoothK);
        r.alpha = lerp(r.alpha, targetAlpha, smoothK);
        r.isLagoon = d.isLagoon;
        r.isWaterLanding = d.isWaterLanding;
      } else if (this.activeRibbons.length < this.maxRibbons) {
        this.activeRibbons.push({
          ...d,
          alpha: instant ? targetAlpha : targetAlpha * 0.22,
          thick0: instant ? d.thick0 : d.thick0 * 0.45,
          v0: instant ? d.v0 : d.v0 * 0.72,
        });
        matched.add(this.activeRibbons.length - 1);
      }
    }

    // Unmatched ribbons (e.g. gate closed or dammed!) visibly thin, retract, and cut off
    for (let j = this.activeRibbons.length - 1; j >= 0; j -= 1) {
      if (matched.has(j)) continue;
      const r = this.activeRibbons[j];
      r.alpha = lerp(r.alpha, 0, fadeOutK);
      r.qNorm = lerp(r.qNorm, 0, fadeOutK);
      r.thick0 = lerp(r.thick0, 0.025, fadeOutK);
      r.v0 = lerp(r.v0, 0.42, fadeOutK);
      const dropFade = Math.max(0.25, r.yFloor - r.yLand);
      const tFade = (-0.58 + Math.sqrt(0.3364 + 19.6 * dropFade)) / 9.8;
      r.landX = r.lipX + r.dx * r.v0 * tFade;
      r.landZ = r.lipZ + r.dz * r.v0 * tFade;
      if (r.alpha < 0.015) {
        this.activeRibbons.splice(j, 1);
      }
    }

    // Rebuild closed thick-shell parabolic geometry for all active ribbons in one buffer
    const count = Math.min(this.activeRibbons.length, this.maxRibbons);
    for (let rIdx = 0; rIdx < count; rIdx += 1) {
      this._writeRibbon(rIdx, this.activeRibbons[rIdx]);
    }
    this.posAttr.needsUpdate = true;
    this.normAttr.needsUpdate = true;
    this.uvAttr.needsUpdate = true;
    this.metaAttr.needsUpdate = true;
    this.flowAttr.needsUpdate = true;
    this.geometry.setDrawRange(0, count * this.trisPerRibbon * 3);

    // Position & scale dynamic plunge foam collars at each active ribbon's real impact point
    for (let i = 0; i < this.collars.length; i += 1) {
      const col = this.collars[i];
      if (i >= count || this.activeRibbons[i].alpha < 0.03) {
        col.group.visible = false;
        continue;
      }
      const r = this.activeRibbons[i];
      const fScale = clamp(r.qNorm, 0.15, 1.3);
      const cAlpha = r.alpha * clamp(0.35 + fScale * 0.65, 0.0, 1.0) * (r.isWaterLanding ? 0.96 : 0.62);
      col.group.visible = true;
      col.group.position.set(r.landX, r.yLand + 0.015, r.landZ);
      col.group.rotation.y = Math.atan2(r.dx, r.dz);
      const wScale = Math.max(0.55, r.width * 0.5) * (0.85 + 0.22 * fScale);
      const dScale = (0.62 + 0.28 * fScale) * (r.isWaterLanding ? 1.0 : 0.72);
      col.disc.scale.set(wScale * 1.28, 1.0, dScale * 1.06);
      col.cushion.scale.set(wScale * 0.92, clamp(0.11 + fScale * 0.10, 0.06, 0.24), dScale * 0.36);
      col.discMat.uniforms.uAlpha.value = cAlpha;
      col.cushionMat.uniforms.uAlpha.value = cAlpha * (r.isWaterLanding ? 1.0 : 0.78);
    }
  }

  _writeRibbon(rIdx, r) {
    const { segLen, segRing, vertsPerRibbon, posArr, normArr, uvArr, metaArr, flowArr, _spine } = this;
    const sCrest = 0.22;
    const g = 9.8;
    const vy0 = 0.58;
    const intakeLen = 0.74;
    const dx = r.dx;
    const dz = r.dz;
    // Lateral unit vector across ribbon width (right-handed: side x normal = dir)
    const sx = dz;
    const sz = -dx;
    const halfT0 = r.thick0 * 0.5;
    const yStartC = r.yFloor + halfT0 + 0.024;
    const yLipC = r.yFloor + halfT0 + 0.008;
    const dropH = Math.max(0.28, yLipC - r.yBottom);
    const v0 = Math.max(0.35, r.v0);
    const tFallTotal = (-vy0 + Math.sqrt(vy0 * vy0 + 2 * g * dropH)) / g;

    // 1. Sample 3D parabolic spine p(t) = p0 + v0*t + 0.5*g*t^2
    _spine.length = segLen + 1;
    let arcLen = 0;
    for (let i = 0; i <= segLen; i += 1) {
      const s = i / segLen;
      let horiz; let y; let tau = 0; let speed = v0;
      if (s <= sCrest) {
        const u = s / sCrest;
        horiz = -intakeLen * (1 - u);
        const u2 = u * u;
        const u3 = u2 * u;
        const slopeEnd = -(vy0 / v0) * intakeLen;
        y = (2 * u3 - 3 * u2 + 1) * yStartC + (-2 * u3 + 3 * u2) * yLipC + (u3 - u2) * Math.max(-0.07, slopeEnd * 0.45);
        y = Math.max(y, r.yFloor + halfT0 + 0.006);
      } else {
        tau = (s - sCrest) / (1 - sCrest);
        const tf = tau * tFallTotal;
        horiz = v0 * tf;
        y = yLipC - vy0 * tf - 0.5 * g * tf * tf;
        speed = Math.hypot(v0, vy0 + g * tf);
      }
      if (i > 0) {
        const prev = _spine[i - 1];
        arcLen += Math.hypot(horiz - prev.horiz, y - prev.y);
      }
      _spine[i] = { s, tau, horiz, y, arcLen, speedRatio: speed / v0 };
    }

    // 2. Sweep smooth closed superellipse cross-section around spine
    const ringStride = segRing + 1;
    const vBase = rIdx * vertsPerRibbon;
    const flowSpd = clamp(0.45 + r.qNorm * 0.72, 0.35, 1.5);
    const rAlpha = r.alpha;

    for (let i = 0; i <= segLen; i += 1) {
      const cur = _spine[i];
      const prev = _spine[Math.max(0, i - 1)];
      const next = _spine[Math.min(segLen, i + 1)];
      let th = next.horiz - prev.horiz;
      let ty = next.y - prev.y;
      const tLen = Math.hypot(th, ty) || 1;
      th /= tLen;
      ty /= tLen;
      // Outward normal in (dir, Y) plane: (+Y when flat, +dir when falling)
      const nh = -ty;
      const ny = th;

      // Continuity thinning (Q = w * h * v) + slight air-entrainment puff near plunge
      const coreThick = r.thick0 / Math.pow(cur.speedRatio, 0.56) + 0.058 * cur.tau * cur.tau * clamp(r.qNorm, 0.2, 1.0);
      const halfT = coreThick * 0.5;
      // Vena contracta slight narrowing in mid-air + gentle flare at plunge
      const wFactor = 1.0 - 0.08 * Math.sin(cur.tau * Math.PI * 0.85) + 0.08 * cur.tau * cur.tau;
      const halfW = r.width * 0.5 * wFactor;

      const cxW = r.lipX + dx * cur.horiz;
      const czW = r.lipZ + dz * cur.horiz;

      for (let j = 0; j <= segRing; j += 1) {
        const theta = (j / segRing) * Math.PI * 2;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);
        const cx = Math.sign(cosT) * Math.pow(Math.abs(cosT), 0.58);
        const cn = sinT;

        const offLat = cx * halfW;
        const offN = cn * halfT;
        const px = cxW + sx * offLat + dx * (nh * offN);
        const py = cur.y + ny * offN;
        const pz = czW + sz * offLat + dz * (nh * offN);

        // Smooth analytical outward normal (exact around stadium ring, zero seam)
        const nLat = cosT / Math.max(0.18, halfW);
        const nOut = sinT / Math.max(0.06, halfT);
        let nx = sx * nLat + dx * (nh * nOut);
        let nny = ny * nOut;
        let nz = sz * nLat + dz * (nh * nOut);
        const nl = Math.hypot(nx, nny, nz) || 1;
        nx /= nl; nny /= nl; nz /= nl;

        const vi = vBase + i * ringStride + j;
        const p3 = vi * 3;
        posArr[p3] = px; posArr[p3 + 1] = py; posArr[p3 + 2] = pz;
        normArr[p3] = nx; normArr[p3 + 1] = nny; normArr[p3 + 2] = nz;
        const u2 = vi * 2;
        uvArr[u2] = cx * 0.5 + 0.5;
        uvArr[u2 + 1] = cur.arcLen;
        const m4 = vi * 4;
        metaArr[m4] = cur.s;
        metaArr[m4 + 1] = cur.speedRatio;
        metaArr[m4 + 2] = Math.abs(cx);
        metaArr[m4 + 3] = cn;
        flowArr[u2] = rAlpha;
        flowArr[u2 + 1] = flowSpd;
      }
    }
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
    for (let i = 0; i < this.collars.length; i += 1) {
      this.collars[i].discMat.dispose();
      this.collars[i].cushionMat.dispose();
    }
  }
}

/* ============================================================================
 * MAIN APPLICATION
 * ========================================================================== */

class WaterLabApp {
  constructor() {
    this.host = document.getElementById('wl-canvas-host');
    this.state = {
      scheme: 'c', // baseline | a | b | c
      tool: 'orbit', // orbit | ripple | drop | dam | pour
      time: 'noon', // noon | dusk | night
      phase: 'liquid', // liquid | ice | boil
      view: 'overview',
      cutaway: false,
      swimmer: true,
      gateClosed: false,
      clarity: 0.78,
      waveAmp: 0.95,
      fireLit: true,
    };

    this.simTime = 0;
    this.frameTick = 0;
    this.freezeAmt = 0;
    this.boilAmt = 0;
    this.isUnderwater = false;
    this.shaderErrors = [];
    this.camLerp = null;
    this.bodies = [];
    this.extraBodyCursor = 0;
    this.pointerDown = false;
    this.pointerMoved = false;
    this.pointerStart = new THREE.Vector2();
    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();
    this.lagoonPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -LAGOON_Y);
    this.fpsAccum = 0;
    this.fpsFrames = 0;
    this.toastTimer = null;
    this.swimmerAngle = 0.6;
    this.baselineReady = false;
    this.seagrassUniforms = null;
    this.fishList = [];

    this._initRenderer();
    if (!this.renderer) return;

    // Shared environment & local-light uniforms referenced by all water, foam, mist & caustic shaders
    this.envUniforms = {
      uTime: { value: 0 },
      uClarity: { value: this.state.clarity },
      uWaveAmp: { value: this.state.waveAmp },
      uSunDir: { value: new THREE.Vector3(0.56, 0.72, 0.42).normalize() },
      uSunColor: { value: new THREE.Color(0xfff5e4) },
      uSkyHorizon: { value: new THREE.Color(0xb9dff2) },
      uSkyZenith: { value: new THREE.Color(0x276fb3) },
      uShallowScatter: { value: new THREE.Color(0x2ac4b8) },
      uDeepScatter: { value: new THREE.Color(0x062f4f) },
      uUwFogColor: { value: new THREE.Color(0x0c5b73) },
      uAmbientLight: { value: new THREE.Color(0x9bc4d8) },
      uKeyIrradiance: { value: 1.0 },
      uLightLevel: { value: 1.0 },
      uCausticScale: { value: 1.0 },
      uSpecScale: { value: 1.0 },
      uNightFactor: { value: 0.0 },
      uFirePos: { value: FIRE_POS.clone().add(new THREE.Vector3(0, 1.05, 0)) },
      uFireColor: { value: new THREE.Color(0xff9a3c) },
      uFireInt: { value: 1.2 },
      uLantern0Pos: { value: new THREE.Vector3(4.6, 0.45, 6.2) },
      uLantern0Int: { value: 0.0 },
      uLantern1Pos: { value: new THREE.Vector3(0, -99, 0) },
      uLantern1Int: { value: 0.0 },
      uLanternColor: { value: new THREE.Color(0xffb44d) },
    };

    this._initScene();
    this._initTerrainAndFluid();
    this._initPropsAndUnderwaterWorld();
    this._initWaterSystems();
    this._initBaselineMaterials();
    this._initPhysicsBodies();
    this._initSwimmer();
    this._initParticlesAndAtmosphere();
    this._initRenderTargets();
    this._bindUI();
    this._applyQueryParams();
    this._prewarm();
    this._syncUI();
    this._applySchemeVisibility();
    this._applyTimePreset(this.state.time);

    // Expose inspection hook for automated smoke tests
    window.__waterLab = {
      setScheme: (s) => this.setScheme(s),
      setView: (v, instant = true) => this.setView(v, instant),
      setTime: (t) => this.setTime(t),
      setClarity: (c) => this.setClarity(c),
      setPhase: (p) => this.setPhase(p),
      setPhaseInstant: (p) => { this.setPhase(p); this.freezeAmt = p === 'ice' ? 1 : 0; this.boilAmt = p === 'boil' ? 1 : 0; },
      setCutaway: (c) => this.setCutaway(c),
      setGateClosed: (g) => this.setGateClosed(g),
      setDamCell: (gx, gy, gz, solid) => {
        if (!inGrid(gx, gy, gz) || gz >= CUTAWAY_GZ) return;
        this.terrain.set(gx, gy, gz, solid ? MAT_DAM_USER : MAT_AIR);
        if (solid) this.voxelFluid.mass[vIndex(gx, gy, gz)] = 0;
        this._rebuildTerrainMeshes();
      },
      setInfoOpen: (o) => this._setInfoOpen(o),
      setDrawerOpen: (o) => this._setDrawerOpen(o),
      pourAtFire: () => this.voxelFluid.pourAt(FIRE_CELL.gx, FIRE_CELL.gy + 1, FIRE_CELL.gz, 6.0),
      getState: () => ({
        ...this.state,
        isUnderwater: this.isUnderwater,
        totalSpill: this.voxelFluid.totalSpill,
        waterfallCount: this.waterfallField ? this.waterfallField.activeRibbons.length : 0,
        baselineReady: this.baselineReady,
      }),
      getStats: () => ({ calls: this.renderer.info.render.calls, triangles: this.renderer.info.render.triangles }),
      getShaderErrors: () => this.shaderErrors.slice(),
    };

    this._lastNow = performance.now();
    this._animate = this._animate.bind(this);
    requestAnimationFrame(this._animate);
  }

  _initRenderer() {
    try {
      this.renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: true,
      });
    } catch (err) {
      this._showFatal(err?.message || 'WebGL 初始化失败');
      return;
    }

    const gl = this.renderer.getContext();
    if (!gl || !(gl instanceof WebGL2RenderingContext)) {
      // Allow fallback if browser returns WebGL1 context only if depth texture works
      if (!gl) {
        this._showFatal('当前浏览器不支持 WebGL2 渲染上下文。');
        this.renderer = null;
        return;
      }
    }

    // Hook shader compile error logging for automated smoke diagnostics
    this.renderer.debug.checkShaderErrors = true;
    const origError = console.error.bind(console);
    console.error = (...args) => {
      const msg = args.map((a) => String(a)).join(' ');
      if (msg.includes('THREE.WebGLProgram: Shader Error') || msg.includes('THREE.WebGLShader')) {
        this.shaderErrors.push(msg.slice(0, 400));
      }
      origError(...args);
    };

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(this.dpr);
    const w = this.host.clientWidth || window.innerWidth;
    const h = this.host.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.autoClear = true;
    this.host.appendChild(this.renderer.domElement);

    this.camera = new THREE.PerspectiveCamera(46, w / h, 0.15, 220);
    this.camera.position.copy(CAMERA_PRESETS.overview.pos);

    this.reflectCam = new THREE.PerspectiveCamera(46, w / h, 0.15, 220);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(CAMERA_PRESETS.overview.target);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.minDistance = 2.6;
    this.controls.maxDistance = 42.0;
    // Allow dipping freely below water to explore underwater world & Snell's window
    this.controls.maxPolarAngle = Math.PI * 0.96;
    this.controls.minPolarAngle = 0.08;
    this.controls.addEventListener('start', () => {
      this.camLerp = null;
    });

    window.addEventListener('resize', () => this._onResize());
  }

  _showFatal(msg) {
    const el = document.getElementById('wl-fatal');
    const txt = document.getElementById('wl-fatal-msg');
    if (txt) txt.textContent = msg;
    if (el) el.hidden = false;
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0xb8dcf0, 0.0085);

    this.hemiLight = new THREE.HemisphereLight(0x8ec8f2, 0x5b5244, 1.05);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff5e4, 2.35);
    this.sunLight.position.set(16, 22, 12);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 68;
    const s = 17.5;
    this.sunLight.shadow.camera.left = -s;
    this.sunLight.shadow.camera.right = s;
    this.sunLight.shadow.camera.top = s;
    this.sunLight.shadow.camera.bottom = -s;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.03;
    this.scene.add(this.sunLight);

    // Subtle cool fill light from lagoon side so shaded cliff details stay crisp
    this.fillLight = new THREE.DirectionalLight(0x8ad0e8, 0.42);
    this.fillLight.position.set(-14, 8, 16);
    this.scene.add(this.fillLight);

    // Sky dome
    this.skyUniforms = {
      uZenith: { value: new THREE.Color(0x276fb3) },
      uHorizon: { value: new THREE.Color(0xb9dff2) },
      uGround: { value: new THREE.Color(0x4b6a7a) },
      uSunDir: { value: new THREE.Vector3(0.56, 0.72, 0.42).normalize() },
      uSunGlow: { value: new THREE.Color(0xfff3cf) },
      uStars: { value: 0.0 },
    };
    this.skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(120, 32, 20),
      new THREE.ShaderMaterial({
        uniforms: this.skyUniforms,
        vertexShader: SKY_VERT,
        fragmentShader: SKY_FRAG,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
      })
    );
    this.scene.add(this.skyDome);
  }

  _initTerrainAndFluid() {
    this.terrain = new VoxelTerrain();
    this.voxelFluid = new VoxelFluidSim(this.terrain);
    this.ripple = new RippleField2D();
    this.ripple.bakeSolidMask(this.terrain);

    this.sharedUniforms = createSharedSurfaceUniforms(this.voxelFluid.wetTexture, this.envUniforms);

    this.terrainMat = patchStandardMaterial(
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.86,
        metalness: 0.04,
      }),
      this.sharedUniforms,
      'terrain'
    );

    this.terrainMesh = new THREE.Mesh(this.terrain.buildGeometry(false), this.terrainMat);
    this.terrainMesh.castShadow = true;
    this.terrainMesh.receiveShadow = true;
    this.scene.add(this.terrainMesh);

    this.frontWallMesh = new THREE.Mesh(this.terrain.buildGeometry(true), this.terrainMat);
    this.frontWallMesh.castShadow = true;
    this.frontWallMesh.receiveShadow = true;
    this.scene.add(this.frontWallMesh);

    // Diorama dark slate plinth base (also acts as the -6.85m abyssal trench floor!)
    const plinthMat = patchStandardMaterial(
      new THREE.MeshStandardMaterial({
        color: 0x2a3944,
        roughness: 0.88,
        metalness: 0.08,
      }),
      this.sharedUniforms,
      'plinth'
    );
    this.plinthMesh = new THREE.Mesh(new THREE.BoxGeometry(GX + 0.04, 1.1, GZ + 0.04), plinthMat);
    this.plinthMesh.position.set(0, OY - 0.40, 0);
    this.plinthMesh.receiveShadow = true;
    this.scene.add(this.plinthMesh);
  }

  _rebuildTerrainMeshes() {
    const oldMain = this.terrainMesh.geometry;
    this.terrainMesh.geometry = this.terrain.buildGeometry(false);
    oldMain.dispose();
    const oldFront = this.frontWallMesh.geometry;
    this.frontWallMesh.geometry = this.terrain.buildGeometry(true);
    oldFront.dispose();
    this.ripple.bakeSolidMask(this.terrain);
  }

  _makeStdMat(hex, roughness = 0.82, metalness = 0.06, key = 'prop') {
    this._matCache = this._matCache || new Map();
    const cacheKey = `${key}-${hex}`;
    if (this._matCache.has(cacheKey)) return this._matCache.get(cacheKey);
    const mat = patchStandardMaterial(
      new THREE.MeshStandardMaterial({ color: hex, roughness, metalness }),
      this.sharedUniforms,
      cacheKey
    );
    this._matCache.set(cacheKey, mat);
    return mat;
  }

  _initPropsAndUnderwaterWorld() {
    const stoneLight = this._makeStdMat(0xb9b2a1, 0.86, 0.04, 'ruin');
    const stoneMid = this._makeStdMat(0x9a9485, 0.88, 0.04, 'ruinm');
    const woodMat = this._makeStdMat(0x7c5333, 0.86, 0.04, 'wood');
    const woodDark = this._makeStdMat(0x573922, 0.90, 0.04, 'woodd');
    const ironMat = this._makeStdMat(0x3f474d, 0.55, 0.65, 'iron');
    const brassMat = this._makeStdMat(0xd4a44a, 0.36, 0.78, 'brass');
    const trunkMat = this._makeStdMat(0x63442c, 0.92, 0.02, 'trunk');
    const leafMatA = this._makeStdMat(0x4b7f43, 0.84, 0.02, 'leafa');
    const leafMatB = this._makeStdMat(0x5e9652, 0.82, 0.02, 'leafb');

    const addBox = (parent, w, h, d, x, y, z, mat, rx = 0, ry = 0, rz = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, rz);
      m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    };

    // 1. Submerged Ancient Stone Archway (centered near x = 0.6, z = 4.2, rising from -5.6 to -0.3)
    const archGroup = new THREE.Group();
    archGroup.position.set(0.6, 0, 4.2);
    archGroup.rotation.y = 0.22;
    addBox(archGroup, 1.15, 4.4, 1.15, -2.15, -3.5, 0, stoneMid);
    addBox(archGroup, 1.4, 0.5, 1.4, -2.15, -5.4, 0, stoneLight);
    addBox(archGroup, 1.35, 0.45, 1.35, -2.15, -1.45, 0, stoneLight);
    addBox(archGroup, 1.15, 4.4, 1.15, 2.15, -3.5, 0, stoneMid);
    addBox(archGroup, 1.4, 0.5, 1.4, 2.15, -5.4, 0, stoneLight);
    addBox(archGroup, 1.35, 0.45, 1.35, 2.15, -1.45, 0, stoneLight);
    // Stepped voxel arch span
    addBox(archGroup, 1.1, 0.72, 1.05, -1.55, -0.95, 0, stoneLight, 0, 0, -0.22);
    addBox(archGroup, 1.1, 0.72, 1.05, 1.55, -0.95, 0, stoneLight, 0, 0, 0.22);
    addBox(archGroup, 1.25, 0.72, 1.05, -0.68, -0.58, 0, stoneLight, 0, 0, -0.08);
    addBox(archGroup, 1.25, 0.72, 1.05, 0.68, -0.58, 0, stoneLight, 0, 0, 0.08);
    addBox(archGroup, 0.85, 0.86, 1.18, 0.0, -0.45, 0, stoneMid); // keystone just below surface
    this.scene.add(archGroup);

    // 2. Emergent Broken Twin Pillars (great for reflections & shoreline foam rings!)
    for (let i = 0; i < EMERGENT_PILLARS.length; i += 1) {
      const p = EMERGENT_PILLARS[i];
      const h = p.yMax - p.yMin;
      const g = new THREE.Group();
      g.position.set(p.x, 0, p.z);
      addBox(g, p.r * 1.65, h, p.r * 1.65, 0, p.yMin + h * 0.5, 0, stoneLight);
      addBox(g, p.r * 2.0, 0.5, p.r * 2.0, 0, p.yMin + 0.25, 0, stoneMid);
      addBox(g, p.r * 1.9, 0.36, p.r * 1.9, 0, p.yMax - 0.15, 0, stoneMid);
      // Chipped broken crown block
      addBox(g, p.r * 0.9, 0.45, p.r * 0.85, i === 0 ? -0.22 : 0.2, p.yMax + 0.2, 0.12, stoneLight);
      this.scene.add(g);
    }

    // 3. Fallen & stub underwater columns + pebbles
    addBox(this.scene, 1.0, 3.4, 1.0, 2.7, -6.2, 6.8, stoneMid, 1.48, 0.62, 0.35);
    addBox(this.scene, 0.95, 2.1, 0.95, -2.2, -3.1, 1.3, stoneMid);
    addBox(this.scene, 0.9, 1.8, 0.9, 3.4, -3.2, 0.9, stoneLight);
    addBox(this.scene, 0.85, 2.4, 0.85, -5.2, -5.0, 7.6, stoneMid);

    // Scattered reef pebbles & small voxel coral accents
    const coralMatA = this._makeStdMat(0xd96b5c, 0.78, 0.02, 'corala');
    const coralMatB = this._makeStdMat(0xe0a14e, 0.78, 0.02, 'coralb');
    for (let i = 0; i < 42; i += 1) {
      const rx = -8.5 + hash3(i, 1, 2) * 17.5;
      const rz = -0.2 + hash3(i, 3, 4) * 9.5;
      const fy = this.terrain.getFloorYAtWorld(rx, rz);
      if (fy > -0.3) continue;
      const sz = 0.22 + hash3(i, 5, 6) * 0.36;
      const isCoral = fy > -2.5 && rx > 3.5 && hash3(i, 7, 8) > 0.62;
      if (isCoral) {
        addBox(this.scene, sz * 0.8, sz * 1.4, sz * 0.8, rx, fy + sz * 0.65, rz, i % 2 === 0 ? coralMatA : coralMatB, 0, hash3(i, 2, 9) * 3, 0);
      } else {
        addBox(this.scene, sz * 1.3, sz * 0.52, sz * 1.1, rx, fy + sz * 0.22, rz, i % 2 === 0 ? stoneMid : stoneLight, 0, hash3(i, 9, 1) * 3, 0);
      }
    }

    // 4. Glowing Underwater Crystal Cluster (deep trench at x = 1.9, z = 6.1)
    const crystalGroup = new THREE.Group();
    const cy = this.terrain.getFloorYAtWorld(1.9, 6.1);
    crystalGroup.position.set(1.9, cy, 6.1);
    const crystalMat = patchStandardMaterial(
      new THREE.MeshStandardMaterial({
        color: 0x56f5e8,
        emissive: 0x1de8d8,
        emissiveIntensity: 1.85,
        roughness: 0.22,
        metalness: 0.12,
      }),
      this.sharedUniforms,
      'crystal'
    );
    const spikes = [
      [0, 0.95, 0, 0.38, 1.9, 0.38, 0.08, 0.2, -0.06],
      [-0.45, 0.62, 0.22, 0.28, 1.25, 0.28, 0.25, 0.5, 0.34],
      [0.42, 0.70, -0.18, 0.30, 1.42, 0.30, -0.18, 0.1, -0.32],
      [0.12, 0.45, 0.44, 0.24, 0.92, 0.24, 0.42, 0.8, 0.08],
      [-0.22, 0.40, -0.38, 0.22, 0.82, 0.22, -0.38, -0.3, 0.22],
    ];
    for (let i = 0; i < spikes.length; i += 1) {
      const [x, y, z, w, h, d, rx, ry, rz] = spikes[i];
      addBox(crystalGroup, w, h, d, x, y, z, crystalMat, rx, ry, rz);
    }
    this.scene.add(crystalGroup);
    this.crystalLight = new THREE.PointLight(0x3af5e6, 9.5, 11.5, 1.5);
    this.crystalLight.position.set(1.9, cy + 1.5, 6.1);
    this.scene.add(this.crystalLight);

    // 5. Sunken Treasure Chest framed under the stone arch
    const chestGroup = new THREE.Group();
    const chestY = this.terrain.getFloorYAtWorld(0.4, 4.3);
    chestGroup.position.set(0.4, chestY, 4.3);
    chestGroup.rotation.y = -0.35;
    addBox(chestGroup, 1.15, 0.62, 0.78, 0, 0.31, 0, woodDark);
    addBox(chestGroup, 1.20, 0.28, 0.82, 0, 0.72, -0.05, woodMat, -0.24, 0, 0);
    addBox(chestGroup, 1.24, 0.10, 0.86, 0, 0.56, 0, brassMat);
    addBox(chestGroup, 0.14, 0.68, 0.86, -0.36, 0.36, 0, brassMat);
    addBox(chestGroup, 0.14, 0.68, 0.86, 0.36, 0.36, 0, brassMat);
    const goldMat = patchStandardMaterial(
      new THREE.MeshStandardMaterial({
        color: 0xffd35c,
        emissive: 0xffaa22,
        emissiveIntensity: 1.35,
        roughness: 0.28,
        metalness: 0.82,
      }),
      this.sharedUniforms,
      'gold'
    );
    addBox(chestGroup, 0.88, 0.14, 0.54, 0, 0.60, 0.06, goldMat);
    this.scene.add(chestGroup);
    this.chestLight = new THREE.PointLight(0xffb84a, 4.2, 6.5, 1.6);
    this.chestLight.position.set(0.4, chestY + 1.0, 4.4);
    this.scene.add(this.chestLight);

    // 6. Small Wooden Jetty / Pier extending from left sandy bank
    const jetty = new THREE.Group();
    jetty.position.set(-9.6, 0, 6.0);
    // 6 pilings reaching down into the lagoon bed (crisp depth foam rings!)
    for (let i = 0; i < 3; i += 1) {
      const px = 0.8 + i * 2.15;
      addBox(jetty, 0.34, 4.2, 0.34, px, -0.95, -0.78, woodDark);
      addBox(jetty, 0.34, 4.2, 0.34, px, -0.95, 0.78, woodDark);
    }
    // Stringers & deck planks
    addBox(jetty, 5.6, 0.22, 0.22, 2.8, 0.54, -0.72, woodDark);
    addBox(jetty, 5.6, 0.22, 0.22, 2.8, 0.54, 0.72, woodDark);
    for (let i = 0; i < 12; i += 1) {
      const py = 0.70 + (hash3(i, 2, 1) - 0.5) * 0.03;
      addBox(jetty, 0.38, 0.10, 1.98, 0.25 + i * 0.46, py, 0, i % 3 === 0 ? woodDark : woodMat);
    }
    // Small bollard & mooring rope lantern
    addBox(jetty, 0.26, 0.45, 0.26, 5.2, 0.95, -0.78, woodDark);
    this.scene.add(jetty);

    // 7. Hero Campfire on Mid Right Terrace (extinguishable by voxel water!)
    this.fireGroup = new THREE.Group();
    this.fireGroup.position.copy(FIRE_POS);
    // Stone ring
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      addBox(this.fireGroup, 0.28, 0.20, 0.24, Math.cos(a) * 0.42, 0.10, Math.sin(a) * 0.42, stoneMid, 0, a, 0);
    }
    // Crossed logs
    addBox(this.fireGroup, 0.78, 0.16, 0.16, 0, 0.14, 0, woodDark, 0.12, 0.4, 0.16);
    addBox(this.fireGroup, 0.78, 0.16, 0.16, 0, 0.14, 0, woodDark, -0.14, 1.5, -0.12);
    addBox(this.fireGroup, 0.72, 0.15, 0.15, 0, 0.18, 0, woodDark, 0.1, 2.5, -0.15);
    this.coalMat = new THREE.MeshStandardMaterial({
      color: 0x2b1a14,
      emissive: 0xff5a1f,
      emissiveIntensity: 2.2,
      roughness: 0.75,
    });
    addBox(this.fireGroup, 0.46, 0.12, 0.46, 0, 0.08, 0, this.coalMat);
    // Stylized layered flame core
    this.flameMatOuter = new THREE.MeshBasicMaterial({ color: 0xff6e24, transparent: true, opacity: 0.88 });
    this.flameMatInner = new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.95 });
    this.flameOuter = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), this.flameMatOuter);
    this.flameOuter.scale.set(0.85, 1.55, 0.85);
    this.flameOuter.position.y = 0.56;
    this.fireGroup.add(this.flameOuter);
    this.flameInner = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), this.flameMatInner);
    this.flameInner.scale.set(0.75, 1.35, 0.75);
    this.flameInner.position.y = 0.48;
    this.fireGroup.add(this.flameInner);
    this.scene.add(this.fireGroup);

    this.fireLight = new THREE.PointLight(0xff7b32, 7.5, 12.0, 1.5);
    this.fireLight.position.copy(FIRE_POS).add(new THREE.Vector3(0, 1.1, 0));
    this.scene.add(this.fireLight);

    // 8. Stylized Micro-Voxel Coastal Trees (strong silhouettes for mirror reflections!)
    const buildTree = (wx, wz, scale = 1.0) => {
      const fy = this.terrain.getFloorYAtWorld(wx, wz);
      const tg = new THREE.Group();
      tg.position.set(wx, fy, wz);
      tg.scale.setScalar(scale);
      addBox(tg, 0.58, 2.3, 0.58, 0, 1.15, 0, trunkMat);
      addBox(tg, 2.35, 0.95, 2.35, 0, 2.55, 0, leafMatA);
      addBox(tg, 1.75, 0.85, 1.75, 0.1, 3.35, -0.05, leafMatB);
      addBox(tg, 1.05, 0.75, 1.05, -0.05, 4.05, 0.05, leafMatA);
      this.scene.add(tg);
    };
    buildTree(-8.8, -8.8, 1.15);
    buildTree(-6.2, -5.8, 0.92);
    buildTree(8.6, -8.4, 1.08);
    buildTree(9.8, -3.2, 0.88);
    buildTree(-10.4, 1.4, 0.82);

    // 9. Swaying Underwater Seagrass (single InstancedMesh with vertex sway shader)
    const grassGeo = new THREE.PlaneGeometry(0.22, 1.15, 1, 4);
    grassGeo.translate(0, 0.575, 0);
    const grassMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: this.sharedUniforms.uTime,
        uFreezeAmt: this.sharedUniforms.uFreezeAmt,
        uClipY: this.sharedUniforms.uClipY,
        uClipSign: this.sharedUniforms.uClipSign,
        uAmbientLight: this.envUniforms.uAmbientLight,
        uSunColor: this.envUniforms.uSunColor,
        uKeyIrradiance: this.envUniforms.uKeyIrradiance,
      },
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform float uFreezeAmt;
        varying vec2 vUv;
        varying vec3 vWPos;
        void main() {
          vUv = uv;
          vec3 p = position;
          float phase = instanceMatrix[3][0] * 0.9 + instanceMatrix[3][2] * 1.1;
          float sway = sin(uTime * 2.1 + phase + uv.y * 2.4) * 0.22 * uv.y * uv.y * (1.0 - uFreezeAmt * 0.9);
          p.x += sway;
          p.z += sway * 0.6;
          vec4 wp = modelMatrix * instanceMatrix * vec4(p, 1.0);
          vWPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uClipY;
        uniform float uClipSign;
        uniform vec3 uAmbientLight;
        uniform vec3 uSunColor;
        uniform float uKeyIrradiance;
        varying vec2 vUv;
        varying vec3 vWPos;
        void main() {
          if (uClipSign != 0.0 && (vWPos.y - uClipY) * uClipSign < 0.0) discard;
          vec3 bot = vec3(0.05, 0.22, 0.18);
          vec3 top = vec3(0.18, 0.52, 0.34);
          vec3 col = mix(bot, top, vUv.y);
          vec3 lit = uAmbientLight * 0.68 + uSunColor * uKeyIrradiance * 0.42;
          float shade = 0.62 + 0.38 * vUv.y;
          gl_FragColor = vec4(col * lit * shade, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      side: THREE.DoubleSide,
    });
    const grassCount = 190;
    const grassInst = new THREE.InstancedMesh(grassGeo, grassMat, grassCount);
    const dummy = new THREE.Object3D();
    let placed = 0;
    for (let attempt = 0; attempt < 600 && placed < grassCount; attempt += 1) {
      const gx = -8.2 + hash3(attempt, 11, 2) * 17.5;
      const gz = 0.2 + hash3(attempt, 13, 5) * 9.0;
      const fy = this.terrain.getFloorYAtWorld(gx, gz);
      if (fy > -0.65 || fy < -5.2) continue;
      dummy.position.set(gx, fy - 0.05, gz);
      dummy.rotation.set(0, hash3(attempt, 17, 3) * Math.PI * 2, 0);
      const sc = 0.55 + hash3(attempt, 19, 7) * 0.85;
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      grassInst.setMatrixAt(placed, dummy.matrix);
      placed += 1;
    }
    grassInst.count = placed;
    grassInst.instanceMatrix.needsUpdate = true;
    this.scene.add(grassInst);

    // 10. Swimming Fish School (14 micro-voxel koi & reef fish)
    const fishColors = [0xff8c42, 0xffd166, 0x5ce1e6, 0xff6b6b, 0xf4f1de];
    for (let i = 0; i < 14; i += 1) {
      const fg = new THREE.Group();
      const fHex = fishColors[i % fishColors.length];
      const fMat = patchStandardMaterial(
        new THREE.MeshStandardMaterial({
          color: fHex,
          emissive: fHex,
          emissiveIntensity: 0.22,
          roughness: 0.35,
        }),
        this.sharedUniforms,
        `fish-${i % fishColors.length}`
      );
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.16, 0.44), fMat);
      fg.add(body);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.20), fMat);
      tail.position.z = -0.28;
      fg.add(tail);
      this.scene.add(fg);
      this.fishList.push({
        group: fg,
        tail,
        cx: -0.5 + (i % 3) * 1.4,
        cz: 3.4 + Math.floor(i / 5) * 1.3,
        rx: 2.2 + (i % 4) * 0.65,
        rz: 1.4 + (i % 3) * 0.6,
        y: -1.35 - (i % 5) * 0.85,
        speed: 0.38 + (i % 4) * 0.11,
        phase: (i / 14) * Math.PI * 2,
      });
    }
  }

  _initWaterSystems() {
    const env = this.envUniforms;
    const sharedLightBindings = {
      uTime: env.uTime,
      uClarity: env.uClarity,
      uSunDir: env.uSunDir,
      uSunColor: env.uSunColor,
      uSkyHorizon: env.uSkyHorizon,
      uSkyZenith: env.uSkyZenith,
      uShallowScatter: env.uShallowScatter,
      uDeepScatter: env.uDeepScatter,
      uAmbientLight: env.uAmbientLight,
      uKeyIrradiance: env.uKeyIrradiance,
      uLightLevel: env.uLightLevel,
      uSpecScale: env.uSpecScale,
      uNightFactor: env.uNightFactor,
      uFirePos: env.uFirePos,
      uFireColor: env.uFireColor,
      uFireInt: env.uFireInt,
      uLantern0Pos: env.uLantern0Pos,
      uLantern0Int: env.uLantern0Int,
      uLantern1Pos: env.uLantern1Pos,
      uLantern1Int: env.uLantern1Int,
      uLanternColor: env.uLanternColor,
    };

    // Shared offscreen target & resolution uniform holders
    this.rtUniforms = {
      uSceneColor: { value: null },
      uSceneDepth: { value: null },
      uReflectMap: { value: null },
      uResolution: { value: new THREE.Vector2(1280, 720) },
      uHasRefract: { value: 1.0 },
    };

    // 1. Optical Continuous Lagoon Mesh (Scheme A & C)
    const lagoonGeo = new THREE.PlaneGeometry(RIP_W, RIP_D, 110, 68);
    lagoonGeo.rotateX(-Math.PI / 2);
    this.opticalUniforms = {
      ...sharedLightBindings,
      uLagoonY: { value: LAGOON_Y },
      uNear: { value: this.camera.near },
      uFar: { value: this.camera.far },
      uWaveAmp: env.uWaveAmp,
      uFreezeAmt: { value: 0 },
      uBoilAmt: { value: 0 },
      uHasReflect: { value: 1 },
      uUwFogColor: env.uUwFogColor,
      uResolution: this.rtUniforms.uResolution,
      uSceneColor: this.rtUniforms.uSceneColor,
      uSceneDepth: this.rtUniforms.uSceneDepth,
      uReflectMap: this.rtUniforms.uReflectMap,
      uRippleMap: { value: this.ripple.texture },
      uRippleBounds: { value: new THREE.Vector4(RIP_MIN_X, RIP_MIN_Z, 1 / RIP_W, 1 / RIP_D) },
      uReflectVP: { value: new THREE.Matrix4() },
    };
    this.opticalLagoonMat = new THREE.ShaderMaterial({
      uniforms: this.opticalUniforms,
      vertexShader: OPTICAL_WATER_VERT,
      fragmentShader: OPTICAL_WATER_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
    });
    this.opticalLagoonMesh = new THREE.Mesh(lagoonGeo, this.opticalLagoonMat);
    this.opticalLagoonMesh.position.set((RIP_MIN_X + RIP_MAX_X) * 0.5, LAGOON_Y, (RIP_MIN_Z + RIP_MAX_Z) * 0.5);
    this.opticalLagoonMesh.renderOrder = 6;
    this.scene.add(this.opticalLagoonMesh);

    // 2. Unified Optical/Voxel Fluid Material (Scheme A pools, Scheme C smooth pools, Scheme B crisp voxel fluid)
    this.voxelWaterUniforms = {
      ...sharedLightBindings,
      uNear: { value: this.camera.near },
      uFar: { value: this.camera.far },
      uWaveAmp: env.uWaveAmp,
      uHybridOptical: { value: 1.0 },
      uHasRefract: this.rtUniforms.uHasRefract,
      uResolution: this.rtUniforms.uResolution,
      uSceneColor: this.rtUniforms.uSceneColor,
      uSceneDepth: this.rtUniforms.uSceneDepth,
      uClipY: this.sharedUniforms.uClipY,
      uClipSign: this.sharedUniforms.uClipSign,
      uFreezeAmt: { value: 0 },
      uBoilAmt: { value: 0 },
    };
    this.voxelWaterMat = new THREE.ShaderMaterial({
      uniforms: this.voxelWaterUniforms,
      vertexShader: VOXEL_WATER_VERT,
      fragmentShader: VOXEL_WATER_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
    });
    this.voxelWaterMesh = new THREE.Mesh(this.voxelFluid.geometry, this.voxelWaterMat);
    this.voxelWaterMesh.renderOrder = 6;
    this.voxelWaterMesh.frustumCulled = false;
    this.scene.add(this.voxelWaterMesh);

    // 3. Scheme A optical upper/mid spring pools (reuses true depth-buffer optical shader, includes spillway notch)
    const buildBasinGeo = (xMin, xMax, zMin, zMax, ySurf, notchZEnd, yLip, floorY) => {
      const positions = [];
      const normals = [];
      const metas = [];
      const flows = [];
      const indices = [];
      const pushRect = (rx0, rx1, rz0, rz1, nxSeg, nzSeg, slopeToLip) => {
        const base = positions.length / 3;
        for (let j = 0; j <= nzSeg; j += 1) {
          const vz = j / nzSeg;
          const z = lerp(rz0, rz1, vz);
          const y = slopeToLip ? lerp(ySurf, yLip, vz * vz * (3 - 2 * vz)) : ySurf;
          const dz = slopeToLip ? ((yLip - ySurf) / Math.max(0.05, rz1 - rz0)) * 6 * vz * (1 - vz) : 0;
          const nLen = Math.hypot(1, dz);
          for (let i = 0; i <= nxSeg; i += 1) {
            const x = lerp(rx0, rx1, i / nxSeg);
            positions.push(x, y, z);
            normals.push(0, 1 / nLen, -dz / nLen);
            const dx = -x;
            const dzt = (notchZEnd + 0.3) - z;
            const inv = 1 / Math.max(0.65, Math.hypot(dx, dzt));
            const spd = slopeToLip ? 1.15 : (0.28 + 0.42 * smoothstepNum(zMin, zMax, z));
            metas.push(Math.max(0.18, y - floorY), spd * 0.4, 1.0, slopeToLip ? 0.14 : 0.04);
            flows.push(dx * inv * spd, dzt * inv * spd);
          }
        }
        const stride = nxSeg + 1;
        for (let j = 0; j < nzSeg; j += 1) {
          for (let i = 0; i < nxSeg; i += 1) {
            const a = base + j * stride + i;
            const b = a + 1;
            const c = a + stride;
            const d = c + 1;
            indices.push(a, c, d, a, d, b);
          }
        }
      };
      const smoothstepNum = (e0, e1, v) => {
        const u = clamp((v - e0) / Math.max(0.0001, e1 - e0), 0, 1);
        return u * u * (3 - 2 * u);
      };
      pushRect(xMin, xMax, zMin, zMax, 12, 8, false);
      pushRect(-0.99, 0.99, zMax, notchZEnd, 4, 4, true);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
      geo.setAttribute('aWaterMeta', new THREE.Float32BufferAttribute(metas, 4));
      geo.setAttribute('aFlowVec', new THREE.Float32BufferAttribute(flows, 2));
      geo.setIndex(indices);
      geo.computeBoundingSphere();
      return geo;
    };

    this.schemeAPoolsGroup = new THREE.Group();
    const upPoolA = new THREE.Mesh(buildBasinGeo(-3.0, 3.0, -10.0, -6.0, 4.44, -5.0, 4.24, 4.0), this.voxelWaterMat);
    const midPoolA = new THREE.Mesh(buildBasinGeo(-3.0, 3.0, -5.0, -2.0, 2.46, -1.0, 2.24, 2.0), this.voxelWaterMat);
    upPoolA.renderOrder = 6;
    midPoolA.renderOrder = 6;
    this.schemeAPoolsGroup.add(upPoolA, midPoolA);
    this.scene.add(this.schemeAPoolsGroup);

    // 4. Dynamic Real-Time Physics-Driven Waterfall Field (zero hardcoded coordinates in Scheme C!)
    this.waterfallField = new DynamicWaterfallField(
      sharedLightBindings,
      this.rtUniforms,
      this.sharedUniforms.uClipY,
      this.sharedUniforms.uClipSign
    );
    this.waterfallGroup = this.waterfallField.group;
    this.scene.add(this.waterfallGroup);

    // 5. Aquarium Cutaway Front Cross-Section Water Slab (at z = CUTAWAY_Z)
    this.cutawaySlabUniforms = {
      uTime: env.uTime,
      uClarity: env.uClarity,
      uFreezeAmt: { value: 0 },
      uKeyIrradiance: env.uKeyIrradiance,
      uLightLevel: env.uLightLevel,
      uAmbientLight: env.uAmbientLight,
      uShallowScatter: env.uShallowScatter,
      uDeepScatter: env.uDeepScatter,
      uSunColor: env.uSunColor,
    };
    const slabH = 6.85 + LAGOON_Y;
    const slabGeo = new THREE.PlaneGeometry(22.0, slabH);
    this.cutawaySlabMesh = new THREE.Mesh(
      slabGeo,
      new THREE.ShaderMaterial({
        uniforms: this.cutawaySlabUniforms,
        vertexShader: CUTAWAY_SLAB_VERT,
        fragmentShader: CUTAWAY_SLAB_FRAG,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    this.cutawaySlabMesh.position.set(0, -6.85 + slabH * 0.5, CUTAWAY_Z + 0.01);
    this.cutawaySlabMesh.renderOrder = 9;
    this.cutawaySlabMesh.visible = false;
    this.scene.add(this.cutawaySlabMesh);
  }

  _initBaselineMaterials() {
    this.baselineGroup = new THREE.Group();
    this.baselineGroup.visible = false;

    try {
      this.waterFactory = createWaterShaderFactory();
      const hasDerivatives = this.renderer.capabilities.isWebGL2 || this.renderer.extensions.has('OES_standard_derivatives');
      const caps = { standardDerivatives: hasDerivatives };

      this.baseSurfaceMat = this.waterFactory.getWaterMaterial(SHADER_QUALITY_TIERS.MEDIUM, {
        materialRole: WATER_MATERIAL_ROLES.RIVER_SURFACE,
        shallowColor: '#4fb8b0',
        midColor: '#1f7a8c',
        deepColor: '#0d3b56',
        foamColor: '#dff2f8',
        flowSpeed: 0.72,
        opacity: 0.86,
      });

      this.basePoolMat = fixtureWaterMaterial({
        role: 'pool',
        tier: SHADER_QUALITY_TIERS.MEDIUM,
        capabilities: caps,
      });
      this.baseCascadeMat = fixtureWaterMaterial({
        role: 'cascade',
        tier: SHADER_QUALITY_TIERS.MEDIUM,
        capabilities: caps,
      });

      const lagGeo = new THREE.PlaneGeometry(RIP_W, RIP_D, 48, 28);
      lagGeo.rotateX(-Math.PI / 2);
      const pos = lagGeo.getAttribute('position');
      const depths = new Float32Array(pos.count);
      const weights = new Float32Array(pos.count * 4);
      for (let i = 0; i < pos.count; i += 1) {
        const wx = pos.getX(i) + (RIP_MIN_X + RIP_MAX_X) * 0.5;
        const wz = pos.getZ(i) + (RIP_MIN_Z + RIP_MAX_Z) * 0.5;
        depths[i] = clamp(LAGOON_Y - this.terrain.getFloorYAtWorld(wx, wz), 0.1, 4.0);
        weights[i * 4 + 2] = 1.0;
      }
      lagGeo.setAttribute('aWaterDepth', new THREE.BufferAttribute(depths, 1));
      lagGeo.setAttribute('aWaterDomainWeights', new THREE.BufferAttribute(weights, 4));
      const lagMesh = new THREE.Mesh(lagGeo, this.baseSurfaceMat);
      lagMesh.position.set((RIP_MIN_X + RIP_MAX_X) * 0.5, LAGOON_Y, (RIP_MIN_Z + RIP_MAX_Z) * 0.5);
      lagMesh.renderOrder = 5;
      this.baselineGroup.add(lagMesh);

      const attachFlow = (geo, fx, fy, fz, fw) => {
        const cnt = geo.getAttribute('position').count;
        const arr = new Float32Array(cnt * 4);
        for (let i = 0; i < cnt; i += 1) {
          arr[i * 4] = fx; arr[i * 4 + 1] = fy; arr[i * 4 + 2] = fz; arr[i * 4 + 3] = fw;
        }
        geo.setAttribute('aFlow', new THREE.BufferAttribute(arr, 4));
      };

      const upGeo = new THREE.PlaneGeometry(6.0, 4.0, 8, 8);
      upGeo.rotateX(-Math.PI / 2);
      attachFlow(upGeo, 0, 0, 1, 0.25);
      const upMesh = new THREE.Mesh(upGeo, this.basePoolMat);
      upMesh.position.set(0, 4.65, -8.0);
      this.baselineGroup.add(upMesh);

      const midGeo = new THREE.PlaneGeometry(6.0, 3.0, 8, 8);
      midGeo.rotateX(-Math.PI / 2);
      attachFlow(midGeo, 0, 0, 1, 0.25);
      const midMesh = new THREE.Mesh(midGeo, this.basePoolMat);
      midMesh.position.set(0, 2.55, -3.5);
      this.baselineGroup.add(midMesh);

      const c1Geo = new THREE.PlaneGeometry(2.0, 2.2, 4, 8);
      attachFlow(c1Geo, 0, -1, 0, 1.0);
      const c1 = new THREE.Mesh(c1Geo, this.baseCascadeMat);
      c1.position.set(0, 3.3, -4.92);
      this.baselineGroup.add(c1);

      const c2Geo = new THREE.PlaneGeometry(2.0, 2.35, 4, 8);
      attachFlow(c2Geo, 0, -1, 0, 1.0);
      const c2 = new THREE.Mesh(c2Geo, this.baseCascadeMat);
      c2.position.set(0, 1.05, -0.92);
      this.baselineGroup.add(c2);

      this.baselineReady = true;
    } catch (err) {
      // Honest graceful fallback if anything in baseline shader fails
      console.warn('Baseline shader init fallback:', err);
      const fbMat = new THREE.MeshStandardMaterial({
        color: 0x2c8a98,
        roughness: 0.45,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
      });
      const lagMesh = new THREE.Mesh(new THREE.PlaneGeometry(RIP_W, RIP_D), fbMat);
      lagMesh.rotation.x = -Math.PI / 2;
      lagMesh.position.set((RIP_MIN_X + RIP_MAX_X) * 0.5, LAGOON_Y, (RIP_MIN_Z + RIP_MAX_Z) * 0.5);
      this.baselineGroup.add(lagMesh);
      this.baselineReady = false;
    }

    this.scene.add(this.baselineGroup);
  }

  _createBodyMesh(kind) {
    const g = new THREE.Group();
    // Keep floating/sinking bodies clipped cleanly in planar reflection pass
    if (kind === 'crate') {
      const m = this._makeStdMat(0xb07c47, 0.82, 0.04, 'crate');
      const trim = this._makeStdMat(0x5c3c20, 0.88, 0.04, 'cratet');
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.92, 0.92), m);
      box.castShadow = true;
      box.receiveShadow = true;
      g.add(box);
      const band1 = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.14, 0.96), trim);
      band1.position.y = 0.28;
      const band2 = band1.clone();
      band2.position.y = -0.28;
      g.add(band1, band2);
      return { mesh: g, size: 0.92, density: 0.46, radius: 0.52 };
    }
    if (kind === 'barrel') {
      const m = this._makeStdMat(0x8e5630, 0.80, 0.04, 'barrel');
      const iron = this._makeStdMat(0x3b4248, 0.45, 0.72, 'barreli');
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.36, 0.88, 12), m);
      cyl.castShadow = true;
      cyl.receiveShadow = true;
      g.add(cyl);
      const r1 = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.40, 0.08, 12), iron);
      r1.position.y = 0.26;
      const r2 = r1.clone();
      r2.position.y = -0.26;
      g.add(r1, r2);
      return { mesh: g, size: 0.88, density: 0.30, radius: 0.42 };
    }
    if (kind === 'lantern') {
      const wood = this._makeStdMat(0x53341d, 0.85, 0.04, 'lanternw');
      const glow = patchStandardMaterial(
        new THREE.MeshStandardMaterial({
          color: 0xffe4a1,
          emissive: 0xffa630,
          emissiveIntensity: 2.1,
          roughness: 0.3,
        }),
        this.sharedUniforms,
        'lanterng'
      );
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.14, 0.66), wood);
      base.position.y = -0.18;
      const core = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), glow);
      core.position.y = 0.10;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.44, 0.22, 4), wood);
      cap.position.y = 0.42;
      cap.rotation.y = Math.PI * 0.25;
      g.add(base, core, cap);
      const light = new THREE.PointLight(0xffb44d, 5.5, 9.0, 1.5);
      light.position.y = 0.35;
      g.add(light);
      return { mesh: g, size: 0.62, density: 0.22, radius: 0.38 };
    }
    // Heavy stone / iron anchor block
    const mat = this._makeStdMat(0x454f57, 0.68, 0.45, 'anchor');
    const block = new THREE.Mesh(new THREE.DodecahedronGeometry(0.44, 0), mat);
    block.castShadow = true;
    block.receiveShadow = true;
    g.add(block);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 8, 12), mat);
    ring.position.y = 0.44;
    g.add(ring);
    return { mesh: g, size: 0.82, density: 2.65, radius: 0.46 };
  }

  _spawnBody(kind, x, y, z) {
    if (this.bodies.length >= 14) {
      const old = this.bodies.splice(5, 1)[0];
      if (old) this.scene.remove(old.mesh);
    }
    const spec = this._createBodyMesh(kind);
    spec.mesh.position.set(x, y, z);
    spec.mesh.rotation.y = hash3(x * 10, y * 10, z * 10) * Math.PI * 2;
    this.scene.add(spec.mesh);
    this.bodies.push({
      kind,
      mesh: spec.mesh,
      size: spec.size,
      density: spec.density,
      radius: spec.radius,
      pos: new THREE.Vector3(x, y, z),
      vel: new THREE.Vector3(0, 0, 0),
      rot: new THREE.Vector3(0, spec.mesh.rotation.y, 0),
      angVel: new THREE.Vector3(0, 0, 0),
      prevSub: 0,
    });
  }

  _initPhysicsBodies() {
    for (let i = 0; i < this.bodies.length; i += 1) {
      this.scene.remove(this.bodies[i].mesh);
    }
    this.bodies.length = 0;
    this._spawnBody('crate', -1.8, 0.3, 2.2);
    this._spawnBody('crate', 2.4, 0.3, 3.8);
    this._spawnBody('barrel', -4.2, 0.4, 4.6);
    this._spawnBody('lantern', 4.6, 0.4, 6.2);
    this._spawnBody('stone', -3.0, -3.6, 5.2);
  }

  _initSwimmer() {
    const g = new THREE.Group();
    const skin = this._makeStdMat(0xf1c29b, 0.8, 0.02, 'swimskin');
    const tunic = this._makeStdMat(0xc84b31, 0.78, 0.02, 'swimtunic');
    const pants = this._makeStdMat(0x2b3e50, 0.85, 0.02, 'swimpants');
    const hair = this._makeStdMat(0x3b2618, 0.9, 0.02, 'swimhair');

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), skin);
    head.position.y = 1.25;
    head.castShadow = true;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.14, 0.41), hair);
    cap.position.y = 1.44;
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.62, 0.28), tunic);
    torso.position.y = 0.76;
    torso.castShadow = true;

    const armGeo = new THREE.BoxGeometry(0.16, 0.52, 0.16);
    armGeo.translate(0, -0.22, 0);
    this.swimArmL = new THREE.Mesh(armGeo, tunic);
    this.swimArmL.position.set(-0.33, 0.98, 0);
    this.swimArmR = new THREE.Mesh(armGeo, tunic);
    this.swimArmR.position.set(0.33, 0.98, 0);

    const legGeo = new THREE.BoxGeometry(0.18, 0.50, 0.18);
    legGeo.translate(0, -0.24, 0);
    this.swimLegL = new THREE.Mesh(legGeo, pants);
    this.swimLegL.position.set(-0.13, 0.46, 0);
    this.swimLegR = new THREE.Mesh(legGeo, pants);
    this.swimLegR.position.set(0.13, 0.46, 0);

    g.add(head, cap, torso, this.swimArmL, this.swimArmR, this.swimLegL, this.swimLegR);
    this.scene.add(g);
    this.swimmerGroup = g;
    this.swimmerPos = new THREE.Vector3();
  }

  _initParticlesAndAtmosphere() {
    this.dropletTex = createSoftDropletTexture();
    this.mistTex = createMistCloudTexture();
    this.mistSystem = new MistParticleSystem(280, this.mistTex, this.envUniforms);
    this.spraySystem = new SprayParticleSystem(460, this.dropletTex, this.envUniforms);
    this.scene.add(this.mistSystem.points, this.spraySystem.points);

    // Underwater volumetric god-rays (visible only when camera is below water)
    this.godRayGroup = new THREE.Group();
    this.godRayMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: this.sharedUniforms.uTime,
        uIntensity: { value: 0.24 },
        uColor: { value: new THREE.Color(0x9ff7ff) },
      },
      vertexShader: GODRAY_VERT,
      fragmentShader: GODRAY_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const raySpots = [
      [-1.8, 3.2, 1.3],
      [0.9, 4.1, 1.6],
      [2.8, 5.4, 1.4],
      [-0.4, 1.6, 1.1],
      [-4.2, 4.5, 1.2],
      [4.2, 2.5, 1.1],
      [1.4, 6.8, 1.5],
      [-2.4, 6.2, 1.25],
    ];
    for (let i = 0; i < raySpots.length; i += 1) {
      const [rx, rz, rad] = raySpots[i];
      const cone = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.45, rad * 1.15, 7.2, 12, 1, true), this.godRayMat);
      cone.position.set(rx, -3.4, rz);
      cone.rotation.z = -0.18;
      cone.rotation.x = 0.12;
      this.godRayGroup.add(cone);
    }
    this.godRayGroup.visible = false;
    this.scene.add(this.godRayGroup);

    // Marine snow: strictly clipped INSIDE the submerged lagoon volume, visible only underwater/cutaway
    const snowCount = 200;
    const snowPos = new Float32Array(snowCount * 3);
    const snowPhase = new Float32Array(snowCount);
    const snowSize = new Float32Array(snowCount);
    for (let i = 0; i < snowCount; i += 1) {
      snowPos[i * 3] = -9.6 + hash3(i, 21, 1) * 19.2;
      snowPos[i * 3 + 1] = -6.4 + hash3(i, 22, 2) * 5.9;
      snowPos[i * 3 + 2] = -0.3 + hash3(i, 23, 3) * 9.8;
      snowPhase[i] = hash3(i, 24, 4) * Math.PI * 2;
      snowSize[i] = 0.032 + hash3(i, 25, 5) * 0.038;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
    snowGeo.setAttribute('aPhase', new THREE.BufferAttribute(snowPhase, 1));
    snowGeo.setAttribute('aSize', new THREE.BufferAttribute(snowSize, 1));
    this.marineSnowMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: this.envUniforms.uTime,
        uLagoonY: { value: LAGOON_Y },
        uOpacity: { value: 0.24 },
        uLightLevel: this.envUniforms.uLightLevel,
        uClarity: this.envUniforms.uClarity,
        uAmbientLight: this.envUniforms.uAmbientLight,
      },
      vertexShader: /* glsl */ `
        attribute float aPhase;
        attribute float aSize;
        uniform float uTime;
        uniform float uLagoonY;
        varying vec3 vWPos;
        varying float vFade;
        void main() {
          vec3 p = position;
          p.x += sin(uTime * 0.35 + aPhase) * 0.24;
          p.y += sin(uTime * 0.28 + aPhase * 1.7) * 0.16;
          p.z += cos(uTime * 0.31 + aPhase * 1.3) * 0.24;
          vec4 wp = modelMatrix * vec4(p, 1.0);
          vWPos = wp.xyz;
          vec4 mv = viewMatrix * wp;
          float dist = length(mv.xyz);
          // Fade out far motes and anything close to the water surface
          vFade = (1.0 - smoothstep(4.5, 16.0, dist)) * smoothstep(uLagoonY - 0.12, uLagoonY - 0.55, wp.y);
          gl_PointSize = clamp(aSize * (210.0 / max(0.8, -mv.z)), 0.0, 5.5);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uLagoonY;
        uniform float uOpacity;
        uniform float uLightLevel;
        uniform float uClarity;
        uniform vec3 uAmbientLight;
        varying vec3 vWPos;
        varying float vFade;
        void main() {
          if (vFade <= 0.01) discard;
          if (vWPos.y >= uLagoonY - 0.12) discard;
          if (abs(vWPos.x) > 10.4 || vWPos.z < -0.65 || vWPos.z > 9.75) discard;
          vec2 d = gl_PointCoord - 0.5;
          float r2 = dot(d, d) * 4.0;
          if (r2 >= 1.0) discard;
          float soft = (1.0 - r2);
          soft *= soft;
          float turbBoost = mix(1.45, 0.72, clamp(uClarity, 0.0, 1.0));
          vec3 tint = mix(vec3(0.45, 0.52, 0.38), vec3(0.68, 0.88, 0.92), clamp(uClarity, 0.0, 1.0));
          vec3 col = tint * (uAmbientLight * 0.85 + vec3(0.06, 0.10, 0.14) * max(0.12, uLightLevel));
          gl_FragColor = vec4(col, soft * vFade * uOpacity * turbBoost * mix(0.28, 1.0, uLightLevel));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
    this.marineSnow = new THREE.Points(snowGeo, this.marineSnowMat);
    this.marineSnow.visible = false;
    this.marineSnow.renderOrder = 11;
    this.scene.add(this.marineSnow);
  }

  _initRenderTargets() {
    const size = new THREE.Vector2();
    this.renderer.getDrawingBufferSize(size);
    const rw = Math.max(256, size.x);
    const rh = Math.max(256, size.y);

    // Non-MSAA offscreen target + DepthTexture for optical refraction & Beer-Lambert depth
    this.refractRT = new THREE.WebGLRenderTarget(rw, rh, {
      samples: 0,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      type: THREE.UnsignedByteType,
    });
    this.refractRT.depthTexture = new THREE.DepthTexture(rw, rh);
    this.refractRT.depthTexture.format = THREE.DepthFormat;
    this.refractRT.depthTexture.type = THREE.UnsignedIntType;

    // Half-resolution planar mirror reflection target
    const hw = Math.max(256, Math.floor(rw * 0.5));
    const hh = Math.max(144, Math.floor(rh * 0.5));
    this.reflectRT = new THREE.WebGLRenderTarget(hw, hh, {
      samples: 0,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      type: THREE.UnsignedByteType,
    });

    this.rtUniforms.uSceneColor.value = this.refractRT.texture;
    this.rtUniforms.uSceneDepth.value = this.refractRT.depthTexture;
    this.rtUniforms.uReflectMap.value = this.reflectRT.texture;
    this.rtUniforms.uResolution.value.set(rw, rh);
  }

  _onResize() {
    const w = this.host.clientWidth || window.innerWidth;
    const h = this.host.clientHeight || window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();

    const size = new THREE.Vector2();
    this.renderer.getDrawingBufferSize(size);
    const rw = Math.max(256, size.x);
    const rh = Math.max(256, size.y);
    this.refractRT.setSize(rw, rh);
    this.reflectRT.setSize(Math.max(256, Math.floor(rw * 0.5)), Math.max(144, Math.floor(rh * 0.5)));
    this.rtUniforms.uResolution.value.set(rw, rh);
  }

  _getSchemeAWaterfallDescriptors() {
    const g = 9.8;
    const vy0 = 0.58;
    const makeDesc = (key, width, lipZ, yFloor, yLand, v0, thick0) => {
      const yLipC = yFloor + thick0 * 0.5 + 0.008;
      const tLand = (-vy0 + Math.sqrt(vy0 * vy0 + 2 * g * Math.max(0.35, yLipC - yLand))) / g;
      return {
        planeKey: key,
        spanMin: 11,
        spanMax: 13,
        width,
        dx: 0,
        dz: 1,
        lipX: 0,
        lipZ,
        yFloor,
        yLand,
        yBottom: yLand - 0.24,
        v0,
        thick0,
        qNorm: 0.95,
        impactSpeed: Math.hypot(v0, vy0 + g * tLand),
        landX: 0,
        landZ: lipZ + v0 * tLand,
        isLagoon: Math.abs(yLand - LAGOON_Y) < 0.3,
        isWaterLanding: true,
      };
    };
    return [
      makeDesc('a-upper', 1.98, -5.0, 4.0, 2.46, 1.48, 0.24),
      makeDesc('a-lower', 1.98, -1.0, 2.0, LAGOON_Y, 1.62, 0.25),
    ];
  }

  _prewarm() {
    this.voxelFluid.seedUpperPools();
    for (let i = 0; i < 85; i += 1) {
      this.voxelFluid.step(1 / 45, true, 0, true);
    }
    const hybrid = this.state.scheme === 'c';
    const ribbons = this.voxelFluid.detectSpillRibbons(hybrid, 0);
    this.voxelFluid.rebuildMesh(hybrid || this.state.scheme !== 'b', this.state.cutaway);
    if (this.state.scheme === 'c') {
      this.waterfallField.update(ribbons, 1 / 60, true);
    } else if (this.state.scheme === 'a') {
      this.waterfallField.update(this._getSchemeAWaterfallDescriptors(), 1 / 60, true);
    }
    // Seed initial plunge ripples around real active landing zones
    const active = this.waterfallField.activeRibbons;
    for (let i = 0; i < 36; i += 1) {
      for (let r = 0; r < active.length; r += 1) {
        const rb = active[r];
        if (rb.isLagoon) {
          this.ripple.disturb(rb.landX + (hash3(i, r, 9) - 0.5) * rb.width * 0.7, rb.landZ + (hash3(i, r, 8) - 0.5) * 0.35, 0.20, 0.62, 0.30);
        }
      }
      this.ripple.step(1 / 60, 0);
    }
  }

  /* ==========================================================================
   * STATE SETTERS & UI WIRING
   * ======================================================================== */

  setScheme(scheme) {
    if (!SCHEME_META[scheme]) return;
    const prev = this.state.scheme;
    this.state.scheme = scheme;

    if (scheme === 'b' && prev !== 'b') {
      this.voxelFluid.fillLagoonVoxel();
      this.voxelFluid.seedUpperPools();
      this.voxelFluid.detectSpillRibbons(false, 0);
      this.voxelFluid.rebuildMesh(false, this.state.cutaway);
      this.waterfallField.clear();
    } else if (scheme === 'c' && prev !== 'c') {
      this.voxelFluid.clearLagoonVoxel();
      this.voxelFluid.seedUpperPools();
      const ribbons = this.voxelFluid.detectSpillRibbons(true, this.freezeAmt);
      this.voxelFluid.rebuildMesh(true, this.state.cutaway);
      this.waterfallField.update(ribbons, 1 / 60, true);
    } else if (scheme === 'a' && prev !== 'a') {
      this.waterfallField.clear();
      this.waterfallField.update(this._getSchemeAWaterfallDescriptors(), 1 / 60, true);
    }

    if (scheme !== 'c' && this.state.phase !== 'liquid') {
      this.state.phase = 'liquid';
    }

    this._applySchemeVisibility();
    this._syncUI();
    this._toast(`已切换至${SCHEME_META[scheme].title}`);
  }

  setTool(tool) {
    if (!TOOL_HINTS[tool]) return;
    this.state.tool = tool;
    this.host.setAttribute('data-tool', tool);
    // Only orbit tool captures left-mouse drag for OrbitControls; other tools keep right-drag for orbit
    this.controls.enableRotate = tool === 'orbit';
    this._syncUI();
    if ((tool === 'dam' || tool === 'pour') && (this.state.scheme === 'baseline' || this.state.scheme === 'a')) {
      this._toast('筑坝与倒水需在方案 B 或方案 C 中生效，已为你自动提示');
    }
  }

  setTime(t) {
    if (!TIME_PRESETS[t]) return;
    this.state.time = t;
    this._applyTimePreset(t);
    this._syncUI();
  }

  setClarity(c) {
    const val = clamp(Number(c), 0, 1);
    if (Number.isNaN(val)) return;
    this.state.clarity = val;
    this.envUniforms.uClarity.value = val;
    const input = document.getElementById('wl-clarity');
    const label = document.getElementById('wl-clarity-val');
    const pct = `${Math.round(val * 100)}%`;
    if (input) {
      input.value = String(val);
      input.setAttribute('aria-valuetext', `水清澈度 ${pct}`);
    }
    if (label) label.textContent = pct;
    this._updateUnderwaterAtmosphere(true);
  }

  setPhase(p) {
    if (!['liquid', 'ice', 'boil'].includes(p)) return;
    if (this.state.scheme !== 'c') {
      this._toast('温度相变仅在方案 C（混合世界水体）可用');
      return;
    }
    this.state.phase = p;
    this._syncUI();
    const label = p === 'ice' ? '寒冬结冰：湖面凝固并浮现冰裂纹' : p === 'boil' ? '地热沸腾：气泡翻涌与蒸汽上升' : '常温液态：恢复自由流动';
    this._toast(label);
  }

  setCutaway(enabled) {
    this.state.cutaway = Boolean(enabled);
    this.frontWallMesh.visible = !this.state.cutaway;
    this._applySchemeVisibility();
    if (this.state.scheme === 'b' || this.state.scheme === 'c') {
      const hybrid = this.state.scheme === 'c';
      this.voxelFluid.detectSpillRibbons(hybrid, this.freezeAmt);
      this.voxelFluid.rebuildMesh(hybrid, this.state.cutaway);
    }
    this._updateUnderwaterAtmosphere(true);
    this._syncUI();
  }

  setGateClosed(closed) {
    this.state.gateClosed = Boolean(closed);
    this.terrain.setGateClosed(this.state.gateClosed);
    this._rebuildTerrainMeshes();
    this._syncUI();
    this._toast(this.state.gateClosed ? '已关闭中池闸门，水位上升后将溢出至右侧篝火' : '已打开中池闸门，水流直泻潟湖');
  }

  setView(viewId, instant = false) {
    const preset = CAMERA_PRESETS[viewId];
    if (!preset) return;
    this.state.view = viewId;
    if (preset.cutaway !== null) {
      this.setCutaway(preset.cutaway);
    }
    if (instant) {
      this.camLerp = null;
      this.camera.position.copy(preset.pos);
      this.controls.target.copy(preset.target);
      this.controls.update();
    } else {
      this.camLerp = {
        pos: preset.pos.clone(),
        target: preset.target.clone(),
        t: 0,
      };
    }
    this._syncUI();
  }

  relightFire() {
    this.state.fireLit = true;
    this.flameOuter.visible = true;
    this.flameInner.visible = true;
    this.coalMat.emissiveIntensity = 2.2;
    this.fireLight.intensity = 7.5;
    this._syncUI();
    this._toast('篝火已重新点燃');
  }

  resetSimulation() {
    this.terrain.buildInitialLayout();
    this._rebuildTerrainMeshes();
    this.state.gateClosed = false;
    this.state.phase = 'liquid';
    this.state.fireLit = true;
    this.flameOuter.visible = true;
    this.flameInner.visible = true;
    this.coalMat.emissiveIntensity = 2.2;
    this.voxelFluid.clearAll();
    this.voxelFluid.seedUpperPools();
    if (this.state.scheme === 'b') {
      this.voxelFluid.fillLagoonVoxel();
    }
    const hybrid = this.state.scheme === 'c';
    const ribbons = this.voxelFluid.detectSpillRibbons(hybrid, 0);
    this.voxelFluid.rebuildMesh(this.state.scheme !== 'b', this.state.cutaway);
    this.waterfallField.clear();
    if (hybrid) {
      this.waterfallField.update(ribbons, 1 / 60, true);
    } else if (this.state.scheme === 'a') {
      this.waterfallField.update(this._getSchemeAWaterfallDescriptors(), 1 / 60, true);
    }
    this.ripple.clear();
    this._initPhysicsBodies();
    this._syncUI();
    this._toast('已重置地形筑坝、水流、篝火与浮物');
  }

  _applySchemeVisibility() {
    const s = this.state.scheme;
    this.baselineGroup.visible = s === 'baseline';
    this.opticalLagoonMesh.visible = s === 'a' || s === 'c';
    this.schemeAPoolsGroup.visible = s === 'a';
    this.waterfallGroup.visible = s === 'a' || s === 'c';
    this.voxelWaterMesh.visible = s === 'b' || s === 'c';
    this.cutawaySlabMesh.visible = this.state.cutaway && (s === 'a' || s === 'c');
    this.frontWallMesh.visible = !this.state.cutaway;

    // Switch unified voxel/basin shader between seamless optical (A/C) and crisp voxel (B)
    const isOpticalBasin = s === 'a' || s === 'c';
    this.voxelWaterUniforms.uHybridOptical.value = isOpticalBasin ? 1.0 : 0.0;
    this.rtUniforms.uHasRefract.value = isOpticalBasin ? 1.0 : 0.0;

    // Caustics & wetness settings per scheme
    this.sharedUniforms.uCausticsOn.value = s === 'baseline' ? 0.0 : s === 'b' ? 0.28 : 1.0;
    this.sharedUniforms.uWetEnabled.value = s === 'baseline' ? 0.0 : 1.0;
  }

  _applyTimePreset(t) {
    const p = TIME_PRESETS[t];
    this.sunLight.position.copy(p.sunDir).multiplyScalar(28);
    this.sunLight.color.copy(p.sunColor);
    this.sunLight.intensity = p.sunIntensity;
    this.hemiLight.color.copy(p.hemiSky);
    this.hemiLight.groundColor.copy(p.hemiGround);
    this.hemiLight.intensity = p.hemiIntensity;
    this.fillLight.color.copy(p.fillColor);
    this.fillLight.intensity = p.fillIntensity;
    this.renderer.toneMappingExposure = p.exposure;

    this.skyUniforms.uZenith.value.copy(p.skyZenith);
    this.skyUniforms.uHorizon.value.copy(p.skyHorizon);
    this.skyUniforms.uGround.value.copy(p.skyGround);
    this.skyUniforms.uSunDir.value.copy(p.sunDir);
    this.skyUniforms.uSunGlow.value.copy(p.sunGlow);
    this.skyUniforms.uStars.value = p.stars;

    const env = this.envUniforms;
    env.uSunDir.value.copy(p.sunDir);
    env.uSunColor.value.copy(p.sunColor);
    env.uSkyHorizon.value.copy(p.skyHorizon);
    env.uSkyZenith.value.copy(p.skyZenith);
    env.uShallowScatter.value.copy(p.shallowScatter);
    env.uDeepScatter.value.copy(p.deepScatter);
    env.uUwFogColor.value.copy(p.uwFogColor);
    env.uAmbientLight.value.copy(p.ambientLight);
    env.uKeyIrradiance.value = p.keyIrradiance;
    env.uLightLevel.value = p.lightLevel;
    env.uCausticScale.value = p.causticScale;
    env.uSpecScale.value = p.specScale;
    env.uNightFactor.value = p.nightFactor;

    this.godRayMat.uniforms.uColor.value.copy(p.sunColor).lerp(new THREE.Color(0x8ff5ff), 0.55);
    this._updateUnderwaterAtmosphere(true);
  }

  _setInfoOpen(open) {
    const btn = document.getElementById('wl-info-toggle');
    const card = document.getElementById('wl-info-card');
    if (!btn || !card) return;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    card.hidden = !open;
  }

  _setDrawerOpen(open) {
    const btn = document.getElementById('wl-drawer-toggle');
    const drawer = document.getElementById('wl-drawer');
    const hint = document.getElementById('wl-tool-hint');
    if (!btn || !drawer) return;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    drawer.hidden = !open;
    if (hint) hint.hidden = open;
  }

  _toast(msg) {
    const el = document.getElementById('wl-toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2600);
  }

  _syncUI() {
    document.querySelectorAll('[data-scheme]').forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.scheme === this.state.scheme ? 'true' : 'false');
    });
    document.querySelectorAll('[data-tool]').forEach((b) => {
      if (b.id === 'wl-canvas-host') return;
      b.setAttribute('aria-pressed', b.dataset.tool === this.state.tool ? 'true' : 'false');
      const voxelOnly = b.dataset.tool === 'dam' || b.dataset.tool === 'pour';
      const dis = voxelOnly && (this.state.scheme === 'baseline' || this.state.scheme === 'a');
      b.setAttribute('aria-disabled', dis ? 'true' : 'false');
    });
    document.querySelectorAll('[data-time]').forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.time === this.state.time ? 'true' : 'false');
    });
    document.querySelectorAll('[data-phase]').forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.phase === this.state.phase ? 'true' : 'false');
      b.setAttribute('aria-disabled', this.state.scheme !== 'c' ? 'true' : 'false');
    });
    document.querySelectorAll('[data-view]').forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.view === this.state.view ? 'true' : 'false');
    });

    const phaseNote = document.getElementById('wl-phase-note');
    if (phaseNote) phaseNote.textContent = this.state.scheme === 'c' ? '可用' : '仅方案 C';

    const cutBtn = document.getElementById('wl-toggle-cutaway');
    const qCutBtn = document.getElementById('wl-quick-cutaway');
    if (cutBtn) cutBtn.setAttribute('aria-pressed', this.state.cutaway ? 'true' : 'false');
    if (qCutBtn) qCutBtn.setAttribute('aria-pressed', this.state.cutaway ? 'true' : 'false');

    const swimBtn = document.getElementById('wl-toggle-swimmer');
    if (swimBtn) swimBtn.setAttribute('aria-pressed', this.state.swimmer ? 'true' : 'false');

    const gateBtn = document.getElementById('wl-toggle-gate');
    if (gateBtn) {
      gateBtn.setAttribute('aria-pressed', this.state.gateClosed ? 'true' : 'false');
      gateBtn.textContent = this.state.gateClosed ? '打开闸门' : '关闭闸门';
    }

    const meta = SCHEME_META[this.state.scheme];
    const it = document.getElementById('wl-info-title');
    const ib = document.getElementById('wl-info-body');
    if (it) it.textContent = meta.title;
    if (ib) ib.textContent = meta.body;

    const hint = document.getElementById('wl-tool-hint');
    if (hint) hint.textContent = TOOL_HINTS[this.state.tool];

    const fireEl = document.getElementById('wl-live-fire');
    if (fireEl) fireEl.textContent = `篝火：${this.state.fireLit ? '燃烧中' : '已熄灭'}`;
  }

  _bindUI() {
    installToolbarFocusFallback(document.getElementById('wl-scheme-bar'));
    installToolbarFocusFallback(document.getElementById('wl-tools'));
    installToolbarFocusFallback(document.getElementById('wl-cam-bar'));

    document.querySelectorAll('[data-scheme]').forEach((b) => {
      b.addEventListener('click', () => this.setScheme(b.dataset.scheme));
    });
    document.querySelectorAll('#wl-tools [data-tool]').forEach((b) => {
      b.addEventListener('click', () => {
        if (b.getAttribute('aria-disabled') === 'true') {
          this._toast('请先切换至方案 B 或方案 C 使用筑坝/倒水工具');
          return;
        }
        this.setTool(b.dataset.tool);
      });
    });
    document.querySelectorAll('[data-time]').forEach((b) => {
      b.addEventListener('click', () => this.setTime(b.dataset.time));
    });
    document.querySelectorAll('[data-phase]').forEach((b) => {
      b.addEventListener('click', () => this.setPhase(b.dataset.phase));
    });
    document.querySelectorAll('[data-view]').forEach((b) => {
      b.addEventListener('click', () => this.setView(b.dataset.view, false));
    });

    document.getElementById('wl-info-toggle')?.addEventListener('click', () => {
      const card = document.getElementById('wl-info-card');
      this._setInfoOpen(card ? card.hidden : false);
    });
    document.getElementById('wl-drawer-toggle')?.addEventListener('click', () => {
      const drawer = document.getElementById('wl-drawer');
      this._setDrawerOpen(drawer ? drawer.hidden : false);
    });
    document.getElementById('wl-toggle-cutaway')?.addEventListener('click', () => this.setCutaway(!this.state.cutaway));
    document.getElementById('wl-quick-cutaway')?.addEventListener('click', () => this.setCutaway(!this.state.cutaway));
    document.getElementById('wl-toggle-swimmer')?.addEventListener('click', () => {
      this.state.swimmer = !this.state.swimmer;
      this.swimmerGroup.visible = this.state.swimmer;
      this._syncUI();
    });
    document.getElementById('wl-toggle-gate')?.addEventListener('click', () => this.setGateClosed(!this.state.gateClosed));

    const clarityInput = document.getElementById('wl-clarity');
    clarityInput?.addEventListener('input', () => {
      this.setClarity(parseFloat(clarityInput.value));
    });

    const waveInput = document.getElementById('wl-wave');
    const waveVal = document.getElementById('wl-wave-val');
    waveInput?.addEventListener('input', () => {
      this.state.waveAmp = parseFloat(waveInput.value);
      this.opticalUniforms.uWaveAmp.value = this.state.waveAmp;
      const txt = this.state.waveAmp.toFixed(2);
      if (waveVal) waveVal.textContent = txt;
      waveInput.setAttribute('aria-valuetext', `波浪强度 ${txt}`);
    });

    document.getElementById('wl-act-drop')?.addEventListener('click', () => {
      const kinds = ['crate', 'barrel', 'lantern', 'stone'];
      const kind = kinds[this.extraBodyCursor % kinds.length];
      this.extraBodyCursor += 1;
      const rx = -5.0 + Math.random() * 10.0;
      const rz = 0.6 + Math.random() * 7.2;
      this._spawnBody(kind, rx, 4.4, rz);
      this._toast('已抛入新测试物体');
    });
    document.getElementById('wl-act-drain')?.addEventListener('click', () => {
      this.voxelFluid.drainUpper();
      const hybrid = this.state.scheme === 'c';
      this.voxelFluid.detectSpillRibbons(hybrid, this.freezeAmt);
      this.voxelFluid.rebuildMesh(this.state.scheme !== 'b', this.state.cutaway);
      this._toast('已抽干上中层蓄水池');
    });
    document.getElementById('wl-act-relight')?.addEventListener('click', () => this.relightFire());
    document.getElementById('wl-act-reset')?.addEventListener('click', () => this.resetSimulation());

    // Pointer interaction on 3D canvas
    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      this.pointerDown = true;
      this.pointerMoved = false;
      this.pointerStart.set(e.clientX, e.clientY);
      if (e.shiftKey) {
        this._handlePointerAction(e, 'ripple', true);
      } else if (this.state.tool !== 'orbit') {
        this._handlePointerAction(e, this.state.tool, true);
      }
    });
    dom.addEventListener('pointermove', (e) => {
      if (!this.pointerDown) return;
      if (Math.hypot(e.clientX - this.pointerStart.x, e.clientY - this.pointerStart.y) > 4) {
        this.pointerMoved = true;
      }
      if (e.shiftKey || this.state.tool === 'ripple') {
        this._handlePointerAction(e, 'ripple', false);
      } else if (this.state.tool === 'pour') {
        this._handlePointerAction(e, 'pour', false);
      }
    });
    window.addEventListener('pointerup', () => {
      this.pointerDown = false;
    });
  }

  _updateNDC(e) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.ndc, this.camera);
  }

  _handlePointerAction(e, tool, isDown) {
    this._updateNDC(e);
    if (tool === 'ripple') {
      const hit = new THREE.Vector3();
      if (this.raycaster.ray.intersectPlane(this.lagoonPlane, hit)) {
        if (this.freezeAmt > 0.7) return;
        this.ripple.disturb(hit.x, hit.z, isDown ? 0.36 : 0.20, isDown ? 0.75 : 0.55, isDown ? 0.48 : 0.22);
        if (isDown) this._spawnSplash(hit.x, LAGOON_Y + 0.08, hit.z, 8, 2.2);
      }
      return;
    }

    if (tool === 'drop' && isDown) {
      const hit = new THREE.Vector3();
      if (this.raycaster.ray.intersectPlane(this.lagoonPlane, hit)) {
        const x = clamp(hit.x, RIP_MIN_X + 1.2, RIP_MAX_X - 1.2);
        const z = clamp(hit.z, RIP_MIN_Z + 1.0, CUTAWAY_Z - 1.0);
        const kinds = ['crate', 'barrel', 'lantern', 'stone'];
        const kind = kinds[this.extraBodyCursor % kinds.length];
        this.extraBodyCursor += 1;
        this._spawnBody(kind, x, 3.8, z);
      }
      return;
    }

    if ((tool === 'dam' && isDown) || tool === 'pour') {
      if (this.state.scheme === 'baseline' || this.state.scheme === 'a') return;
      const hits = this.raycaster.intersectObject(this.terrainMesh, false);
      if (hits.length === 0) return;
      const h = hits[0];
      const n = h.face?.normal || new THREE.Vector3(0, 1, 0);
      const inside = h.point.clone().addScaledVector(n, -0.05);
      const outside = h.point.clone().addScaledVector(n, 0.08);
      const ix = Math.floor(inside.x - OX);
      const iy = Math.floor(inside.y - OY);
      const iz = Math.floor(inside.z - OZ);
      const ox = Math.floor(outside.x - OX);
      const oy = Math.floor(outside.y - OY);
      const oz = Math.floor(outside.z - OZ);

      if (tool === 'dam') {
        if (inGrid(ix, iy, iz) && this.terrain.get(ix, iy, iz) === MAT_DAM_USER) {
          this.terrain.set(ix, iy, iz, MAT_AIR);
          this._rebuildTerrainMeshes();
          this._toast('已拆除筑坝石块');
        } else if (inGrid(ox, oy, oz) && oz < CUTAWAY_GZ && this.terrain.get(ox, oy, oz) === MAT_AIR) {
          this.terrain.set(ox, oy, oz, MAT_DAM_USER);
          this.voxelFluid.mass[vIndex(ox, oy, oz)] = 0;
          this._rebuildTerrainMeshes();
          this._toast('已放置筑坝石块');
        }
      } else if (tool === 'pour') {
        if (inGrid(ox, oy, oz)) {
          this.voxelFluid.pourAt(ox, oy, oz, isDown ? 4.8 : 1.4);
          this._spawnSplash(outside.x, outside.y + 0.2, outside.z, isDown ? 10 : 3, 2.0);
        }
      }
    }
  }

  _applyQueryParams() {
    const q = new URLSearchParams(window.location.search);
    const scheme = q.get('scheme');
    if (scheme && SCHEME_META[scheme]) this.state.scheme = scheme;
    const time = q.get('time');
    if (time && TIME_PRESETS[time]) this.state.time = time;
    const phase = q.get('phase');
    if (phase && ['liquid', 'ice', 'boil'].includes(phase) && this.state.scheme === 'c') this.state.phase = phase;
    if (q.get('cutaway') === '1') this.state.cutaway = true;
    const clarity = q.get('clarity');
    if (clarity !== null && !Number.isNaN(parseFloat(clarity))) {
      this.setClarity(parseFloat(clarity));
    }
    const view = q.get('view');
    if (view && CAMERA_PRESETS[view]) {
      this.setView(view, true);
    }
    if (this.state.scheme === 'b') {
      this.voxelFluid.fillLagoonVoxel();
    }
  }

  /* ==========================================================================
   * SIMULATION UPDATE LOOP
   * ======================================================================== */

  _sampleAnalyticalSwell(wx, wz) {
    const t = this.simTime;
    const amp = this.state.waveAmp * (1.0 - this.freezeAmt);
    const w1 = Math.sin(wx * 0.72 + wz * 0.41 - t * 1.85);
    const w2 = Math.cos(wx * -0.53 + wz * 0.88 - t * 1.42);
    const w3 = Math.sin(wx * 1.65 - wz * 1.25 + t * 2.75);
    return (w1 * 0.055 + w2 * 0.042 + w3 * 0.014) * amp;
  }

  _sampleWaterHeightAt(wx, wz) {
    const s = this.state.scheme;
    if (s === 'baseline') return LAGOON_Y;
    if (s === 'b') return this.voxelFluid.sampleWaterSurfaceY(wx, wz);
    const rip = this.ripple.sample(wx, wz);
    return LAGOON_Y + this._sampleAnalyticalSwell(wx, wz) + rip.h * 0.52 * (1.0 - this.freezeAmt);
  }

  _spawnSplash(x, y, z, count, speed = 2.4) {
    for (let i = 0; i < count; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const r = (0.28 + Math.random() * 0.65) * speed;
      this.spraySystem.spawn(
        x + (Math.random() - 0.5) * 0.30,
        y,
        z + (Math.random() - 0.5) * 0.30,
        Math.cos(a) * r,
        (0.55 + Math.random() * 0.65) * speed,
        Math.sin(a) * r,
        0.86, 0.94, 0.98,
        0.07 + Math.random() * 0.08,
        0.34 + Math.random() * 0.28,
        -10.5,
        0.0
      );
    }
  }

  _updateBodies(dt) {
    const frozen = this.state.scheme === 'c' && this.freezeAmt > 0.65;
    const isOptical = this.state.scheme === 'a' || this.state.scheme === 'c';
    const g = -9.8;

    for (let i = 0; i < this.bodies.length; i += 1) {
      const b = this.bodies[i];
      if (frozen && b.density < 1.0 && Math.abs(b.pos.y - LAGOON_Y) < 0.75) {
        b.vel.multiplyScalar(0.8);
        b.angVel.multiplyScalar(0.8);
        continue;
      }

      // 4-corner Archimedes buoyancy sampling
      const off = b.radius * 0.72;
      const h0 = this._sampleWaterHeightAt(b.pos.x - off, b.pos.z);
      const h1 = this._sampleWaterHeightAt(b.pos.x + off, b.pos.z);
      const h2 = this._sampleWaterHeightAt(b.pos.x, b.pos.z - off);
      const h3 = this._sampleWaterHeightAt(b.pos.x, b.pos.z + off);
      const waterY = (h0 + h1 + h2 + h3) * 0.25;
      const bottom = b.pos.y - b.size * 0.5;
      const sub = clamp((waterY - bottom) / b.size, 0, 1);

      // Splash on water entry
      if (isOptical && b.prevSub < 0.08 && sub >= 0.08 && b.vel.y < -1.2) {
        const imp = clamp(-b.vel.y * 0.085, 0.14, 0.45);
        this.ripple.disturb(b.pos.x, b.pos.z, -imp, b.radius * 1.6, imp * 1.6);
        this._spawnSplash(b.pos.x, waterY + 0.1, b.pos.z, 12, Math.min(3.8, -b.vel.y * 0.55));
      }
      b.prevSub = sub;

      // Gravity + buoyancy (Archimedes: F_b = rho_water / rho_body * sub * |g|)
      let ay = g;
      if (sub > 0) {
        ay += (sub / b.density) * Math.abs(g);
        // Gentle radial push away from any active lagoon waterfall plunge zone
        if (b.density < 1.0 && (this.state.scheme === 'a' || this.state.scheme === 'c')) {
          const ribbons = this.waterfallField.activeRibbons;
          for (let rIdx = 0; rIdx < ribbons.length; rIdx += 1) {
            const rb = ribbons[rIdx];
            if (!rb.isLagoon || rb.alpha < 0.1) continue;
            const dxW = b.pos.x - rb.landX;
            const dzW = b.pos.z - rb.landZ;
            const dW = Math.hypot(dxW, dzW);
            const rad = 2.4 + rb.width * 0.55;
            if (dW < rad) {
              const push = (1.0 - dW / rad) * 2.2 * clamp(rb.qNorm, 0.2, 1.2);
              b.vel.x += (dxW / Math.max(0.2, dW)) * push * dt;
              b.vel.z += (dzW / Math.max(0.2, dW)) * push * dt;
            }
          }
        }
        // Subtle gentle ripple wake when bobbing fast
        if (isOptical && Math.abs(b.vel.y) > 0.35 && Math.random() < 0.4) {
          this.ripple.disturb(b.pos.x, b.pos.z, -b.vel.y * 0.025, b.radius * 0.9, 0.04);
        }
      }

      b.vel.y += ay * dt;
      // Water drag vs air drag
      const drag = sub > 0 ? Math.exp(-(2.4 + sub * 3.1) * dt) : Math.exp(-0.25 * dt);
      b.vel.multiplyScalar(drag);
      b.pos.addScaledVector(b.vel, dt);

      // Keep inside lagoon cove horizontal bounds
      b.pos.x = clamp(b.pos.x, -9.2, 9.2);
      b.pos.z = clamp(b.pos.z, -0.3, CUTAWAY_Z - 0.85);
      // Avoid emergent pillars
      for (let p = 0; p < EMERGENT_PILLARS.length; p += 1) {
        const pil = EMERGENT_PILLARS[p];
        const dx = b.pos.x - pil.x;
        const dz = b.pos.z - pil.z;
        const dist = Math.hypot(dx, dz);
        const minD = pil.r + b.radius + 0.1;
        if (dist < minD && dist > 0.001) {
          b.pos.x = pil.x + (dx / dist) * minD;
          b.pos.z = pil.z + (dz / dist) * minD;
        }
      }

      // Floor collision
      const floorY = this.terrain.getFloorYAtWorld(b.pos.x, b.pos.z);
      if (b.pos.y - b.size * 0.5 < floorY) {
        b.pos.y = floorY + b.size * 0.5;
        if (b.vel.y < -0.5) b.vel.y *= -0.18;
        else b.vel.y = 0;
        b.vel.x *= 0.82;
        b.vel.z *= 0.82;
      }

      // Rotational tilt driven by 4-corner water slope
      if (sub > 0.05 && this.state.scheme !== 'baseline') {
        const targetRoll = clamp((h0 - h1) / (off * 2) * 0.85, -0.42, 0.42);
        const targetPitch = clamp((h3 - h2) / (off * 2) * 0.85, -0.42, 0.42);
        b.angVel.z += (targetRoll - b.rot.z) * 14.0 * dt;
        b.angVel.x += (targetPitch - b.rot.x) * 14.0 * dt;
      } else {
        b.angVel.z *= 0.92;
        b.angVel.x *= 0.92;
      }
      b.angVel.multiplyScalar(Math.exp(-3.4 * dt));
      b.rot.addScaledVector(b.angVel, dt);
      b.mesh.position.copy(b.pos);
      b.mesh.rotation.set(b.rot.x, b.rot.y, b.rot.z);
    }
  }

  _updateSwimmer(dt) {
    if (!this.state.swimmer) return;
    if (this.state.scheme === 'c' && this.freezeAmt > 0.7) return;

    this.swimmerAngle += dt * 0.34;
    const a = this.swimmerAngle;
    const nx = -1.1 + Math.sin(a) * 5.2;
    const nz = 3.8 + Math.sin(a * 2.0) * 2.1;
    const dx = Math.cos(a) * 5.2;
    const dz = Math.cos(a * 2.0) * 4.2;
    const heading = Math.atan2(dx, dz);

    const floorY = this.terrain.getFloorYAtWorld(nx, nz);
    const waterY = this._sampleWaterHeightAt(nx, nz);
    const depth = Math.max(0, waterY - floorY);
    const swimming = depth > 0.95;

    const py = swimming ? waterY - 0.82 : floorY;
    this.swimmerPos.set(nx, py, nz);
    this.swimmerGroup.position.copy(this.swimmerPos);
    this.swimmerGroup.rotation.y = heading;
    this.swimmerGroup.rotation.x = lerp(this.swimmerGroup.rotation.x, swimming ? 0.52 : 0.0, 0.12);

    const stroke = this.simTime * (swimming ? 6.5 : 4.2);
    this.swimArmL.rotation.x = Math.sin(stroke) * (swimming ? 1.15 : 0.55);
    this.swimArmR.rotation.x = -Math.sin(stroke) * (swimming ? 1.15 : 0.55);
    this.swimLegL.rotation.x = -Math.sin(stroke) * (swimming ? 0.85 : 0.5);
    this.swimLegR.rotation.x = Math.sin(stroke) * (swimming ? 0.85 : 0.5);

    // Emit realistic V-shaped Kelvin wake ripples & occasional splash droplets
    if ((this.state.scheme === 'a' || this.state.scheme === 'c') && depth > 0.12) {
      this.ripple.disturb(nx, nz, 0.14, 0.42, 0.24);
      const bx = nx - Math.sin(heading) * 0.42;
      const bz = nz - Math.cos(heading) * 0.42;
      this.ripple.disturb(bx, bz, -0.09, 0.36, 0.18);
      if (Math.random() < 0.22) {
        this.spraySystem.spawn(
          nx + (Math.random() - 0.5) * 0.36,
          LAGOON_Y + 0.06,
          nz + (Math.random() - 0.5) * 0.36,
          (Math.random() - 0.5) * 0.9,
          0.85 + Math.random() * 0.85,
          (Math.random() - 0.5) * 0.9,
          0.86, 0.94, 0.98,
          0.07 + Math.random() * 0.05,
          0.32,
          -10.2,
          0.0
        );
      }
    }
  }

  _updateFish(dt) {
    const t = this.simTime;
    for (let i = 0; i < this.fishList.length; i += 1) {
      const f = this.fishList[i];
      const ang = t * f.speed + f.phase;
      const x = f.cx + Math.sin(ang) * f.rx;
      const z = f.cz + Math.sin(ang * 2.0) * f.rz;
      const y = f.y + Math.sin(t * 1.4 + f.phase) * 0.22;
      const vx = Math.cos(ang) * f.rx;
      const vz = Math.cos(ang * 2.0) * f.rz * 2.0;
      f.group.position.set(x, y, z);
      f.group.rotation.y = Math.atan2(vx, vz);
      f.tail.rotation.y = Math.sin(t * 11.0 + f.phase) * 0.48;
    }
  }

  _updateFireAndParticles(dt) {
    const isNight = this.state.time === 'night';
    const isDusk = this.state.time === 'dusk';
    let fireShaderInt = 0;

    if (this.state.fireLit) {
      const flick = 0.88 + 0.20 * Math.sin(this.simTime * 17.0) + 0.10 * Math.cos(this.simTime * 29.0);
      this.flameOuter.scale.set(0.85 * flick, 1.55 * flick, 0.85 * flick);
      this.flameOuter.rotation.y = this.simTime * 2.5;
      this.flameInner.scale.set(0.72 * flick, 1.32 * flick, 0.72 * flick);
      this.flameInner.rotation.y = -this.simTime * 3.2;
      this.fireLight.intensity = (isNight ? 13.5 : isDusk ? 9.5 : 7.0) * flick;
      this.coalMat.emissiveIntensity = 1.8 + flick * 0.8;
      fireShaderInt = (isNight ? 2.4 : isDusk ? 1.45 : 0.75) * flick;

      if (Math.random() < 0.36) {
        this.spraySystem.spawn(
          FIRE_POS.x + (Math.random() - 0.5) * 0.24,
          FIRE_POS.y + 0.55,
          FIRE_POS.z + (Math.random() - 0.5) * 0.24,
          (Math.random() - 0.5) * 0.30,
          1.2 + Math.random() * 0.95,
          (Math.random() - 0.5) * 0.30,
          1.0, 0.52 + Math.random() * 0.34, 0.12,
          0.075,
          0.55 + Math.random() * 0.25,
          0.45,
          1.0
        );
      }

      // Check voxel water contact in Scheme B & C -> extinguish with soft billowing steam burst!
      if ((this.state.scheme === 'b' || this.state.scheme === 'c') && this.voxelFluid.getFireWaterContact() > 0.08) {
        this.state.fireLit = false;
        this.flameOuter.visible = false;
        this.flameInner.visible = false;
        this.coalMat.emissiveIntensity = 0.0;
        this.fireLight.intensity = 0.0;
        fireShaderInt = 0;
        for (let i = 0; i < 28; i += 1) {
          this.mistSystem.spawn(
            FIRE_POS.x + (Math.random() - 0.5) * 0.65,
            FIRE_POS.y + 0.25 + Math.random() * 0.35,
            FIRE_POS.z + (Math.random() - 0.5) * 0.65,
            (Math.random() - 0.5) * 0.75,
            0.95 + Math.random() * 1.1,
            (Math.random() - 0.5) * 0.75,
            0.88, 0.92, 0.95,
            0.65 + Math.random() * 0.45,
            1.6 + Math.random() * 0.9,
            0.34,
            0.75,
            1.15
          );
        }
        this._syncUI();
        this._toast('水流已熄灭篝火，升起白烟蒸汽！');
      }
    }

    // Sync local warm light uniforms (campfire + up to 2 floating lanterns)
    const env = this.envUniforms;
    env.uFireInt.value = fireShaderInt;
    let lCount = 0;
    const lanternBase = isNight ? 1.85 : isDusk ? 1.15 : 0.42;
    for (let i = 0; i < this.bodies.length && lCount < 2; i += 1) {
      const b = this.bodies[i];
      if (b.kind !== 'lantern') continue;
      if (lCount === 0) {
        env.uLantern0Pos.value.set(b.pos.x, b.pos.y + 0.35, b.pos.z);
        env.uLantern0Int.value = lanternBase;
      } else {
        env.uLantern1Pos.value.set(b.pos.x, b.pos.y + 0.35, b.pos.z);
        env.uLantern1Int.value = lanternBase;
      }
      lCount += 1;
    }
    if (lCount < 1) env.uLantern0Int.value = 0;
    if (lCount < 2) env.uLantern1Int.value = 0;

    // Strictly localized mist, fine gravity spray droplets & 2.5D ripples driven by active waterfall ribbons
    if ((this.state.scheme === 'a' || this.state.scheme === 'c') && this.freezeAmt < 0.85) {
      const ribbons = this.waterfallField.activeRibbons;
      const live = 1.0 - this.freezeAmt;
      for (let i = 0; i < ribbons.length; i += 1) {
        const rb = ribbons[i];
        const strength = rb.alpha * clamp(rb.qNorm, 0.0, 1.35) * live;
        if (strength < 0.06) continue;
        const sx = rb.dz;
        const sz = -rb.dx;

        // Inject real impact ripples & wake foam into 2.5D lagoon field
        if (rb.isLagoon) {
          const off = (Math.random() - 0.5) * rb.width * 0.78;
          const imp = clamp(strength * (0.14 + rb.impactSpeed * 0.025), 0.06, 0.34);
          this.ripple.disturb(
            rb.landX + sx * off,
            rb.landZ + sz * off + (Math.random() - 0.5) * 0.25,
            imp,
            0.52 + rb.width * 0.12,
            clamp(strength * 0.42, 0.08, 0.55)
          );
        }

        // Soft billowing FBM cloud mist hugging the plunge zone (low rise, rapid dissipation, never fills screen!)
        const mistChance = Math.min(0.75, 0.30 * strength * Math.max(0.6, rb.width * 0.6));
        if (Math.random() < mistChance) {
          const off = (Math.random() - 0.5) * rb.width * 0.78;
          const px = rb.landX + sx * off + rb.dx * (Math.random() - 0.35) * 0.35;
          const py = rb.yLand + 0.08 + Math.random() * 0.14;
          const pz = rb.landZ + sz * off + rb.dz * (Math.random() - 0.35) * 0.35;
          const isLarge = rb.width >= 1.4;
          this.mistSystem.spawn(
            px, py, pz,
            rb.dx * (0.28 + Math.random() * 0.32) + sx * (Math.random() - 0.5) * 0.38,
            0.32 + Math.random() * 0.36,
            rb.dz * (0.28 + Math.random() * 0.32) + sz * (Math.random() - 0.5) * 0.38,
            0.84, 0.92, 0.96,
            (isLarge ? 0.78 : 0.48) + Math.random() * 0.42,
            1.25 + Math.random() * 0.65,
            (isLarge ? 0.28 : 0.17) * clamp(strength, 0.25, 1.0),
            0.62,
            1.55
          );
        }

        // Delicate gravity-driven fine water droplets tight around the plunge impact (collide with surface!)
        const dropChance = Math.min(0.55, 0.20 * strength * Math.max(0.6, rb.width * 0.5));
        if (Math.random() < dropChance) {
          const off = (Math.random() - 0.5) * rb.width * 0.85;
          const px = rb.landX + sx * off;
          const py = rb.yLand + 0.10;
          const pz = rb.landZ + sz * off;
          const ang = Math.random() * Math.PI * 2;
          const spd = 0.45 + Math.random() * 0.85;
          this.spraySystem.spawn(
            px, py, pz,
            Math.cos(ang) * spd + rb.dx * 0.42,
            1.15 + Math.random() * 1.15,
            Math.sin(ang) * spd + rb.dz * 0.42,
            0.86, 0.94, 0.98,
            0.055 + Math.random() * 0.045,
            0.32 + Math.random() * 0.24,
            -11.2,
            0.0
          );
        }
      }
    }

    // Geothermal boiling soft rising steam plumes (Scheme C)
    if (this.state.scheme === 'c' && this.boilAmt > 0.05) {
      if (Math.random() < 0.45 * this.boilAmt) {
        const rx = -7.6 + Math.random() * 15.2;
        const rz = 0.2 + Math.random() * 8.6;
        if (this.terrain.getFloorYAtWorld(rx, rz) < -0.3) {
          this.mistSystem.spawn(
            rx,
            LAGOON_Y + 0.12,
            rz,
            (Math.random() - 0.5) * 0.25,
            0.48 + Math.random() * 0.48,
            (Math.random() - 0.5) * 0.25,
            0.84, 0.92, 0.94,
            0.78 + Math.random() * 0.52,
            1.9 + Math.random() * 0.9,
            0.16 * this.boilAmt,
            0.55,
            1.05
          );
        }
      }
    }

    // Subtle crystal pulse (gently balanced for night depth)
    const crysBase = this.isUnderwater ? (isNight ? 9.5 : 13.0) : (isNight ? 5.8 : 8.5);
    this.crystalLight.intensity = crysBase + Math.sin(this.simTime * 2.4) * 1.4;
    this.chestLight.intensity = isNight ? 2.9 : 4.2;

    this.mistSystem.update(dt);
    this.spraySystem.update(dt, (wx, wz) => {
      const floorY = this.terrain.getFloorYAtWorld(wx, wz);
      const isLag = wz >= -1.0 && wz < CUTAWAY_Z && Math.abs(wx) < 10.8;
      return isLag ? Math.max(floorY, LAGOON_Y) : floorY;
    });
  }

  _updateUnderwaterAtmosphere(force = false) {
    const p = TIME_PRESETS[this.state.time];
    const inLagoonXZ = this.camera.position.x > -10.8 && this.camera.position.x < 10.8
      && this.camera.position.z > -1.4 && this.camera.position.z < CUTAWAY_Z;
    const allowUW = this.state.scheme !== 'baseline';
    const nextUW = allowUW && inLagoonXZ && this.camera.position.y < LAGOON_Y - 0.04;

    if (nextUW !== this.isUnderwater || force) {
      this.isUnderwater = nextUW;
      const c = clamp(this.state.clarity, 0, 1);
      const turb = clamp((1 - c - 0.18) / 0.72, 0, 1);
      const rayBase = this.state.time === 'night' ? 0.05 : this.state.time === 'dusk' ? 0.16 : 0.24;
      this.godRayMat.uniforms.uIntensity.value = rayBase * Math.pow(c, 1.5);
      if (this.isUnderwater) {
        this._turbFogTmp = this._turbFogTmp || new THREE.Color();
        this._turbFogTmp.setRGB(0.14 * p.lightLevel, 0.18 * p.lightLevel, 0.08 * p.lightLevel);
        this.scene.fog.color.copy(p.uwFogColor).lerp(this._turbFogTmp, turb * 0.85);
        this.scene.fog.density = p.uwFogBase * lerp(4.2, 0.42, Math.pow(c, 0.85));
        this.hemiLight.color.setHex(this.state.time === 'night' ? 0x1b3f52 : 0x52c8dc);
        this.hemiLight.groundColor.setHex(this.state.time === 'night' ? 0x05121c : 0x0c3447);
        this.hemiLight.intensity = this.state.time === 'night' ? 0.55 : 1.35;
      } else {
        this.scene.fog.color.copy(p.fogColor);
        this.scene.fog.density = p.fogDensity;
        this.hemiLight.color.copy(p.hemiSky);
        this.hemiLight.groundColor.copy(p.hemiGround);
        this.hemiLight.intensity = p.hemiIntensity;
      }
      this.godRayGroup.visible = this.isUnderwater;
      this.marineSnow.visible = allowUW && (this.isUnderwater || this.state.cutaway);
      this.marineSnowMat.uniforms.uOpacity.value = this.isUnderwater ? 0.26 : 0.12;
    }

    const badge = document.getElementById('wl-depth-badge');
    const camEl = document.getElementById('wl-live-cam');
    if (this.isUnderwater) {
      const d = Math.max(0, LAGOON_Y - this.camera.position.y).toFixed(1);
      if (badge) {
        badge.textContent = this.state.scheme === 'b'
          ? `体素水下深度 ${d} m`
          : `水下深度 ${d} m | 抬头可见 Snell 折射窗口`;
        badge.hidden = false;
      }
      if (camEl) camEl.textContent = `相机：水下 ${d} m`;
    } else {
      if (badge) badge.hidden = true;
      if (camEl) camEl.textContent = '相机：水面之上';
    }
  }

  _updateBaselineUniforms() {
    if (!this.baselineReady || this.state.scheme !== 'baseline') return;
    const p = TIME_PRESETS[this.state.time];
    try {
      const sf = surfaceFrame({
        tick: this.frameTick,
        seconds: this.simTime,
        tier: SHADER_QUALITY_TIERS.MEDIUM,
        sunDirection: { x: p.sunDir.x, y: p.sunDir.y, z: p.sunDir.z },
        ambientC: 22,
        rain01: 0,
        shelter01: 0,
        wind: { x: 1.8, z: 1.2 },
        heatC: 0,
      });
      const atmo = {
        effectiveTier: SHADER_QUALITY_TIERS.MEDIUM,
        sunColor: { r: p.sunColor.r, g: p.sunColor.g, b: p.sunColor.b },
        skyColor: { r: p.skyHorizon.r, g: p.skyHorizon.g, b: p.skyHorizon.b },
        fogColor: { r: p.fogColor.r, g: p.fogColor.g, b: p.fogColor.b },
        fogDensity: p.fogDensity,
      };
      this.waterFactory.applySurfaceFrame(sf, atmo);
      this.basePoolMat.applySurfaceFrame(sf, atmo);
      this.baseCascadeMat.applySurfaceFrame(sf, atmo);
    } catch {
      // Fallback direct uniform time tick
      if (this.baseSurfaceMat?.uniforms?.uTime) this.baseSurfaceMat.uniforms.uTime.value = this.simTime;
      if (this.basePoolMat?.uniforms?.uTime) this.basePoolMat.uniforms.uTime.value = this.simTime;
      if (this.baseCascadeMat?.uniforms?.uTime) this.baseCascadeMat.uniforms.uTime.value = this.simTime;
    }
  }

  /* ==========================================================================
   * MULTI-PASS RENDER (REFRACT+DEPTH -> HALF-RES PLANAR REFLECT -> MAIN)
   * ======================================================================== */

  _renderOpticalPasses() {
    const renderer = this.renderer;
    const prevFogColor = this.scene.fog.color.clone();
    const prevFogDensity = this.scene.fog.density;

    // 1. Refraction + Depth pass (hide ALL transparent water, pools, waterfalls & particles so every pool gets clean depth!)
    const prevSchemeA = this.schemeAPoolsGroup.visible;
    const prevWf = this.waterfallGroup.visible;
    const prevVoxel = this.voxelWaterMesh.visible;
    const prevRays = this.godRayGroup.visible;
    const prevSnow = this.marineSnow.visible;
    const prevMist = this.mistSystem.points.visible;
    const prevSpray = this.spraySystem.points.visible;

    this.opticalLagoonMesh.visible = false;
    this.cutawaySlabMesh.visible = false;
    this.schemeAPoolsGroup.visible = false;
    this.waterfallGroup.visible = false;
    this.voxelWaterMesh.visible = false;
    this.godRayGroup.visible = false;
    this.marineSnow.visible = false;
    this.mistSystem.points.visible = false;
    this.spraySystem.points.visible = false;
    this.sharedUniforms.uClipSign.value = 0.0;
    this.rtUniforms.uHasRefract.value = 0.0;

    renderer.setRenderTarget(this.refractRT);
    renderer.clear();
    renderer.render(this.scene, this.camera);

    // Restore above-water elements for planar reflection pass (keep uHasRefract = 0 so they don't read main-cam screen UVs)
    this.schemeAPoolsGroup.visible = prevSchemeA;
    this.waterfallGroup.visible = prevWf;
    this.voxelWaterMesh.visible = prevVoxel;
    this.mistSystem.points.visible = prevMist;
    this.spraySystem.points.visible = prevSpray;

    // 2. Half-resolution Planar Mirror Reflection pass (only when camera is above water)
    if (this.camera.position.y >= LAGOON_Y - 0.12) {
      const p = TIME_PRESETS[this.state.time];
      this.scene.fog.color.copy(p.fogColor);
      this.scene.fog.density = p.fogDensity;

      const cx = this.camera.position.x;
      const cy = Math.max(LAGOON_Y + 0.08, this.camera.position.y);
      const cz = this.camera.position.z;
      const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
      const mirTarget = new THREE.Vector3(cx + fwd.x, 2 * LAGOON_Y - (cy + fwd.y), cz + fwd.z);

      this.reflectCam.fov = this.camera.fov;
      this.reflectCam.aspect = this.camera.aspect;
      this.reflectCam.near = this.camera.near;
      this.reflectCam.far = this.camera.far;
      this.reflectCam.position.set(cx, 2 * LAGOON_Y - cy, cz);
      const horizLen = Math.hypot(fwd.x, fwd.z);
      if (horizLen < 0.02) {
        this.reflectCam.up.set(0, 0, -1);
      } else {
        this.reflectCam.up.set(0, 1, 0);
      }
      this.reflectCam.lookAt(mirTarget);
      this.reflectCam.updateMatrixWorld(true);
      this.reflectCam.updateProjectionMatrix();

      this.opticalUniforms.uReflectVP.value.multiplyMatrices(
        this.reflectCam.projectionMatrix,
        this.reflectCam.matrixWorldInverse
      );

      // Clip everything below lagoon surface so submerged ruins never bleed into reflection
      this.sharedUniforms.uClipY.value = LAGOON_Y - 0.05;
      this.sharedUniforms.uClipSign.value = 1.0;
      this.mistSystem.material.uniforms.uClipY.value = LAGOON_Y - 0.05;
      this.mistSystem.material.uniforms.uClipSign.value = 1.0;
      this.spraySystem.material.uniforms.uClipY.value = LAGOON_Y - 0.05;
      this.spraySystem.material.uniforms.uClipSign.value = 1.0;

      renderer.setRenderTarget(this.reflectRT);
      renderer.clear();
      renderer.render(this.scene, this.reflectCam);

      this.sharedUniforms.uClipSign.value = 0.0;
      this.mistSystem.material.uniforms.uClipSign.value = 0.0;
      this.spraySystem.material.uniforms.uClipSign.value = 0.0;
      this.scene.fog.color.copy(prevFogColor);
      this.scene.fog.density = prevFogDensity;
      this.opticalUniforms.uHasReflect.value = 1.0;
    } else {
      this.opticalUniforms.uHasReflect.value = 0.0;
    }

    // Restore visibility & enable screen-space refraction for main pass
    this.rtUniforms.uHasRefract.value = 1.0;
    this.opticalLagoonMesh.visible = true;
    this.cutawaySlabMesh.visible = this.state.cutaway;
    this.godRayGroup.visible = prevRays;
    this.marineSnow.visible = prevSnow;
    renderer.setRenderTarget(null);
  }

  _animate(now) {
    requestAnimationFrame(this._animate);
    const dt = Math.min((now - this._lastNow) * 0.001, 0.05);
    this._lastNow = now;
    this.simTime += dt;
    this.frameTick += 1;

    // Smooth camera preset lerp
    if (this.camLerp) {
      const k = 1.0 - Math.exp(-5.8 * dt);
      this.camera.position.lerp(this.camLerp.pos, k);
      this.controls.target.lerp(this.camLerp.target, k);
      if (this.camera.position.distanceTo(this.camLerp.pos) < 0.04 && this.controls.target.distanceTo(this.camLerp.target) < 0.04) {
        this.camera.position.copy(this.camLerp.pos);
        this.controls.target.copy(this.camLerp.target);
        this.camLerp = null;
      }
    }
    this.controls.update();

    // Smooth phase interpolation (Scheme C)
    const targetFreeze = this.state.scheme === 'c' && this.state.phase === 'ice' ? 1.0 : 0.0;
    const targetBoil = this.state.scheme === 'c' && this.state.phase === 'boil' ? 1.0 : 0.0;
    this.freezeAmt = lerp(this.freezeAmt, targetFreeze, 1.0 - Math.exp(-3.6 * dt));
    this.boilAmt = lerp(this.boilAmt, targetBoil, 1.0 - Math.exp(-3.6 * dt));

    // Sync time & phase uniforms (shared by reference across all shaders via envUniforms)
    this.envUniforms.uTime.value = this.simTime;
    this.sharedUniforms.uFreezeAmt.value = this.freezeAmt;
    this.opticalUniforms.uFreezeAmt.value = this.freezeAmt;
    this.opticalUniforms.uBoilAmt.value = this.boilAmt;
    this.voxelWaterUniforms.uFreezeAmt.value = this.freezeAmt;
    this.voxelWaterUniforms.uBoilAmt.value = this.boilAmt;
    this.waterfallField.material.uniforms.uFreezeAmt.value = this.freezeAmt;
    this.waterfallField.material.uniforms.uBoilAmt.value = this.boilAmt;
    this.cutawaySlabUniforms.uFreezeAmt.value = this.freezeAmt;

    // Step active fluid simulations & real-time spill-edge waterfall ribbons
    if (this.state.scheme === 'a' || this.state.scheme === 'c') {
      this.ripple.step(dt, this.freezeAmt);
    }
    if (this.state.scheme === 'b' || this.state.scheme === 'c') {
      const hybrid = this.state.scheme === 'c';
      this.voxelFluid.step(dt, hybrid, this.freezeAmt, true);
      const ribbons = this.voxelFluid.detectSpillRibbons(hybrid, this.freezeAmt);
      this.voxelFluid.rebuildMesh(hybrid, this.state.cutaway);
      if (hybrid) {
        this.waterfallField.update(ribbons, dt, false);
        this.sharedUniforms.uUpperWaterY.value = this.voxelFluid.upperWaterY;
        this.sharedUniforms.uMidWaterY.value = this.voxelFluid.midWaterY;
        this.sharedUniforms.uUpperWaterAmt.value = this.voxelFluid.upperAmt;
        this.sharedUniforms.uMidWaterAmt.value = this.voxelFluid.midAmt;
      } else {
        this.sharedUniforms.uUpperWaterAmt.value = this.voxelFluid.upperAmt * 0.55;
        this.sharedUniforms.uMidWaterAmt.value = this.voxelFluid.midAmt * 0.55;
      }
    } else if (this.state.scheme === 'a') {
      this.waterfallField.update(this._getSchemeAWaterfallDescriptors(), dt, false);
      this.sharedUniforms.uUpperWaterY.value = 4.44;
      this.sharedUniforms.uMidWaterY.value = 2.46;
      this.sharedUniforms.uUpperWaterAmt.value = 1.0;
      this.sharedUniforms.uMidWaterAmt.value = 1.0;
    }

    // Update entities & atmosphere
    this._updateSwimmer(dt);
    this._updateBodies(dt);
    this._updateFish(dt);
    this._updateFireAndParticles(dt);
    this._updateUnderwaterAtmosphere(false);
    this._updateBaselineUniforms();

    // Render passes
    if (this.state.scheme === 'a' || this.state.scheme === 'c') {
      this._renderOpticalPasses();
    }
    this.renderer.render(this.scene, this.camera);

    // Update compact telemetry 3x/sec
    this.fpsAccum += dt;
    this.fpsFrames += 1;
    // Initial state should never have stale foam on the first screenshot
    if (this.fpsAccum >= 0.35 || this.frameTick === 2 || this.frameTick === 5) {
      const fps = this.fpsAccum > 0.02 ? Math.round(this.fpsFrames / this.fpsAccum) : 60;
      const fpsEl = document.getElementById('wl-fps');
      const drawsEl = document.getElementById('wl-draws');
      const trisEl = document.getElementById('wl-tris');
      const flowEl = document.getElementById('wl-live-flow');
      if (fpsEl) fpsEl.textContent = String(fps);
      if (drawsEl) drawsEl.textContent = String(this.renderer.info.render.calls);
      if (trisEl) trisEl.textContent = formatTris(this.renderer.info.render.triangles);
      if (flowEl) {
        const rate = this.state.scheme === 'c' ? (this.voxelFluid.totalSpill * 3.0).toFixed(2)
          : this.state.scheme === 'b' ? '体素直连'
          : this.state.scheme === 'a' ? '1.00'
          : '静态';
        flowEl.textContent = `溢流：${rate}`;
      }
      this.fpsAccum = 0;
      this.fpsFrames = 0;
    }
  }
}

new WaterLabApp();
