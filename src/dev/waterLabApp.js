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
    body: '宏观潟湖采用方案 A 全部光学与 2.5D 涟漪浮力；上中层泉池与水渠采用方案 B 真 3D 体素细胞自动机，溢出流量实时驱动瀑布与湖面波纹，并联动石面浸湿蒸发与结冰/沸腾相变。',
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
    stars: 0.25,
    exposure: 1.05,
  },
  night: {
    sunDir: new THREE.Vector3(-0.48, 0.68, -0.55).normalize(),
    sunColor: new THREE.Color(0x9ec4ff),
    sunIntensity: 0.82,
    hemiSky: new THREE.Color(0x344e78),
    hemiGround: new THREE.Color(0x151e29),
    hemiIntensity: 0.62,
    skyZenith: new THREE.Color(0x050b18),
    skyHorizon: new THREE.Color(0x182e4d),
    skyGround: new THREE.Color(0x0a1320),
    sunGlow: new THREE.Color(0xdcebff),
    fogColor: new THREE.Color(0x132640),
    fogDensity: 0.012,
    uwFogColor: new THREE.Color(0x052030),
    uwFogBase: 0.052,
    shallowScatter: new THREE.Color(0x136a7a),
    deepScatter: new THREE.Color(0x031424),
    stars: 1.0,
    exposure: 1.15,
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
          foam[idx] *= 0.976;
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
    this.idxArr = new Uint32Array(maxQuads * 6);
    this.geometry = new THREE.BufferGeometry();
    this.posAttr = new THREE.BufferAttribute(this.posArr, 3);
    this.normAttr = new THREE.BufferAttribute(this.normArr, 3);
    this.metaAttr = new THREE.BufferAttribute(this.metaArr, 4);
    this.posAttr.setUsage(THREE.DynamicDrawUsage);
    this.normAttr.setUsage(THREE.DynamicDrawUsage);
    this.metaAttr.setUsage(THREE.DynamicDrawUsage);
    this.geometry.setAttribute('position', this.posAttr);
    this.geometry.setAttribute('normal', this.normAttr);
    this.geometry.setAttribute('aWaterMeta', this.metaAttr);
    this.geometry.setIndex(new THREE.BufferAttribute(this.idxArr, 1));
    this.geometry.setDrawRange(0, 0);

    this.maxQuads = maxQuads;
    this._accum = 0;
  }

  clearAll() {
    this.mass.fill(0);
    this.delta.fill(0);
    this.flow.fill(0);
    this.spillByX.fill(0);
    this.smoothSpill.fill(0);
    this.totalSpill = 0;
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
    // Wetness hint for initial basins
    for (let z = 2; z <= 10; z += 1) {
      for (let x = 8; x <= 15; x += 1) {
        const c = x + z * GX;
        this.wetVal[c] = 0.85;
        this.wetMaxY[c] = z <= 6 ? 5.2 : 3.1;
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
      const wy = OY + y + 0.95;
      for (let z = 0; z < CUTAWAY_GZ; z += 1) {
        for (let x = 0; x < GX; x += 1) {
          const m = mass[vIndex(x, y, z)];
          if (m > 0.05) {
            touch(x, z, wy);
            touch(x + 1, z, wy - 0.15);
            touch(x - 1, z, wy - 0.15);
            touch(x, z + 1, wy - 0.15);
            touch(x, z - 1, wy - 0.15);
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

  rebuildMesh(hybridMode, cutaway) {
    const { mass, flow, posArr, normArr, metaArr, idxArr, maxQuads } = this;
    const minY = hybridMode ? 7 : 0;
    let q = 0;

    const pushQuad = (
      x0, y0, z0,
      x1, y1, z1,
      x2, y2, z2,
      x3, y3, z3,
      nx, ny, nz,
      depth, fl, isTop, foam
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
      for (let k = 0; k < 4; k += 1) {
        metaArr[mv + k * 4] = depth;
        metaArr[mv + k * 4 + 1] = fl;
        metaArr[mv + k * 4 + 2] = isTop;
        metaArr[mv + k * 4 + 3] = foam;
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

    for (let y = minY; y < GY; y += 1) {
      const wy0 = OY + y;
      for (let z = 0; z < CUTAWAY_GZ; z += 1) {
        const wz0 = OZ + z;
        const wz1 = wz0 + 1.0;
        for (let x = 0; x < GX; x += 1) {
          const idx = vIndex(x, y, z);
          const m = mass[idx];
          if (m < 0.018) continue;

          const wx0 = OX + x;
          const wx1 = wx0 + 1.0;
          const aboveM = getCellMass(x, y + 1, z);
          const belowEmpty = y > 0 && !this.terrain.isSolid(x, y - 1, z) && getCellMass(x, y - 1, z) < 0.92;
          const hFrac = (aboveM > 0.018 || belowEmpty) ? 1.0 : clamp(m, 0.09, 1.0);
          const wy1 = wy0 + hFrac;
          const fl = flow[idx];

          // Estimate vertical water depth for color gradient
          let depth = 0.4 + hFrac;
          for (let dy = 1; dy <= 6 && y + dy < GY; dy += 1) {
            if (mass[vIndex(x, y + dy, z)] > 0.08) depth += 1.0;
            else break;
          }
          // Also slightly deeper look if solid floor is far below
          let belowD = 0;
          for (let dy = 1; dy <= 6 && y - dy >= 0; dy += 1) {
            if (mass[vIndex(x, y - dy, z)] > 0.2) belowD += 0.65;
            else break;
          }
          const colDepth = depth + belowD * 0.55;
          const isFalling = belowEmpty ? 1.0 : 0.0;
          const foam = clamp(fl * 0.85 + isFalling * 0.35 + (aboveM > 0.1 && !belowEmpty ? 0.2 : 0), 0, 1);

          // Top face (hidden if water cell above exists)
          if (aboveM <= 0.018 && !this.terrain.isSolid(x, y + 1, z)) {
            pushQuad(
              wx0, wy1, wz1,
              wx1, wy1, wz1,
              wx1, wy1, wz0,
              wx0, wy1, wz0,
              0, 1, 0,
              colDepth, fl, 1.0, foam
            );
          }

          // Side faces: emit ONLY exposed strips (never internal shared faces!)
          const checkSide = (nx, nz, x0, z0, x1, z1) => {
            const isCutFace = cutaway && z + nz === CUTAWAY_GZ;
            if (!isCutFace && this.isSolidBarrier(x + nx, y, z + nz)) return;
            const nm = isCutFace ? 0 : getCellMass(x + nx, y, z + nz);
            const nAbove = isCutFace ? 0 : getCellMass(x + nx, y + 1, z + nz);
            const nBelowEmpty = !isCutFace && y > 0 && !this.terrain.isSolid(x + nx, y - 1, z + nz) && getCellMass(x + nx, y - 1, z + nz) < 0.92;
            const nTop = nm < 0.018 ? wy0 : wy0 + ((nAbove > 0.018 || nBelowEmpty) ? 1.0 : clamp(nm, 0.09, 1.0));
            if (nTop >= wy1 - 0.005) return;
            const sy0 = Math.max(wy0, nTop);
            pushQuad(
              x0, sy0, z0,
              x1, sy0, z1,
              x1, wy1, z1,
              x0, wy1, z0,
              nx, 0, nz,
              colDepth, isCutFace ? fl * 0.2 : Math.max(fl, isFalling), 0.0, isCutFace ? 0.04 : foam
            );
          };

          checkSide(1, 0, wx1, wz1, wx1, wz0);
          checkSide(-1, 0, wx0, wz0, wx0, wz1);
          checkSide(0, 1, wx0, wz1, wx1, wz1);
          checkSide(0, -1, wx1, wz0, wx0, wz0);
        }
      }
    }

    this.posAttr.needsUpdate = true;
    this.normAttr.needsUpdate = true;
    this.metaAttr.needsUpdate = true;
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

  // Soft stylized cloud bands
  if (d.y > 0.03) {
    vec2 cuv = d.xz / (d.y + 0.18) * 1.4;
    float c1 = sin(cuv.x * 1.7 + sin(cuv.y * 1.3)) * 0.5 + 0.5;
    float c2 = sin(cuv.y * 2.3 - cos(cuv.x * 1.9)) * 0.5 + 0.5;
    float cloud = smoothstep(0.66, 0.90, c1 * 0.55 + c2 * 0.45) * smoothstep(0.03, 0.25, d.y) * (1.0 - smoothstep(0.65, 0.95, d.y));
    vec3 cloudCol = mix(vec3(0.96, 0.97, 0.99), uSunGlow, 0.22);
    col = mix(col, cloudCol, cloud * (0.42 - uStars * 0.32));
  }

  // Sun / moon disc & halo
  float sunDot = max(dot(d, normalize(uSunDir)), 0.0);
  col += uSunGlow * pow(sunDot, 12.0) * 0.32;
  col += uSunGlow * pow(sunDot, 220.0) * 1.35;

  // Crisp stars at dusk/night
  if (uStars > 0.01 && d.y > 0.08) {
    vec2 suv = floor(d.xz / (d.y + 0.2) * 95.0);
    float st = hash21(suv);
    if (st > 0.994) {
      col += vec3(0.85, 0.92, 1.0) * uStars * smoothstep(0.08, 0.35, d.y) * 0.9;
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

vec2 hash22(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p) * 43758.5453);
}

// Returns vec2(minDist, edgeDist) for Voronoi cracks and cellular foam
vec2 voronoi(vec2 x) {
  vec2 n = floor(x);
  vec2 f = fract(x);
  float md = 8.0;
  float md2 = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = hash22(n + g);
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

float foamNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453);
  float b = fract(sin(dot(i + vec2(1.0, 0.0), vec2(127.1, 311.7))) * 43758.5453);
  float c = fract(sin(dot(i + vec2(0.0, 1.0), vec2(127.1, 311.7))) * 43758.5453);
  float d = fract(sin(dot(i + vec2(1.0, 1.0), vec2(127.1, 311.7))) * 43758.5453);
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

void main() {
  vec2 screenUV = gl_FragCoord.xy / max(uResolution, vec2(1.0));
  vec3 V = normalize(cameraPosition - vWPos);
  vec3 L = normalize(uSunDir);

  float live = 1.0 - uFreezeAmt;
  float amp = uWaveAmp * live;
  vec4 rip = texture2D(uRippleMap, clamp(vRipUv, 0.0, 1.0));

  // Analytical multi-octave capillary & swell normal + 2.5D ripple slope
  vec2 p = vWPos.xz;
  float t = uTime;
  float gx = cos(p.x * 0.72 + p.y * 0.41 - t * 1.85) * 0.055 * 0.72
           + sin(p.x * -0.53 + p.y * 0.88 - t * 1.42) * 0.042 * 0.53
           + cos(p.x * 2.85 + p.y * 1.92 - t * 2.9) * 0.022
           + sin(p.x * -4.2 + p.y * 3.6 + t * 3.4) * 0.015;
  float gz = cos(p.x * 0.72 + p.y * 0.41 - t * 1.85) * 0.055 * 0.41
           - sin(p.x * -0.53 + p.y * 0.88 - t * 1.42) * 0.042 * 0.88
           + cos(p.x * 2.85 + p.y * 1.92 - t * 2.9) * 0.018
           - sin(p.x * -4.2 + p.y * 3.6 + t * 3.4) * 0.014;

  // Boiling rapid agitation
  if (uBoilAmt > 0.01) {
    float bx = sin(p.x * 9.5 + t * 9.0) * cos(p.y * 8.2 - t * 7.5);
    float bz = cos(p.x * 8.8 - t * 8.4) * sin(p.y * 9.7 + t * 8.1);
    gx += bx * 0.14 * uBoilAmt;
    gz += bz * 0.14 * uBoilAmt;
  }

  gx = gx * (0.45 + 0.95 * amp) + (rip.g - 0.5) * 1.45 * live;
  gz = gz * (0.45 + 0.95 * amp) + (rip.b - 0.5) * 1.45 * live;
  vec3 N = normalize(vec3(-gx, 1.0, -gz));

  // Underwater underside view: Snell's window!
  if (!gl_FrontFacing) {
    vec3 Nb = normalize(vec3(gx * 0.9, -1.0, gz * 0.9));
    float cosT = max(dot(Nb, V), 0.0);
    // Critical angle ~48.6 deg -> cos(48.6) ~ 0.661
    float snell = smoothstep(0.56, 0.74, cosT);
    vec2 skyUv = clamp(screenUV + Nb.xz * 0.065, 0.002, 0.998);
    vec3 aboveCol = texture2D(uSceneColor, skyUv).rgb;
    vec3 skyFallback = mix(uSkyHorizon, uSkyZenith, clamp(cosT * 1.1, 0.0, 1.0));
    vec3 windowCol = mix(aboveCol, skyFallback + uSunColor * 0.45, 0.35);
    // Bright refracted sun disc inside Snell window
    vec3 refrRay = normalize(vec3(V.x * 1.25, max(0.2, -V.y), V.z * 1.25) - Nb * 0.35);
    float sGlint = pow(max(dot(refrRay, L), 0.0), 42.0);
    windowCol += uSunColor * sGlint * 1.15;
    // Chromatic bright rim along Snell circle edge
    float rim = smoothstep(0.52, 0.66, cosT) * (1.0 - smoothstep(0.66, 0.78, cosT));
    windowCol += vec3(0.45, 0.92, 1.0) * rim * 0.65;
    // Outside Snell window: total internal reflection of deep lagoon teal
    vec3 tirCol = mix(uDeepScatter * 1.25, uShallowScatter * 0.72, 0.35 + 0.35 * sin(p.x * 1.4 + t * 2.0) * cos(p.y * 1.3 - t * 1.6));
    tirCol += vec3(0.08, 0.32, 0.42) * pow(1.0 - cosT, 2.0);
    vec3 outCol = mix(tirCol, windowCol, snell);
    // Frosted underside if frozen
    if (uFreezeAmt > 0.01) {
      vec2 vor = voronoi(p * 1.15);
      float crack = 1.0 - smoothstep(0.0, 0.06, vor.y);
      outCol = mix(outCol, vec3(0.76, 0.93, 1.0) * (0.75 + 0.35 * crack), uFreezeAmt * 0.68);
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

  vec2 refrOffset = vec2(N.x, N.z) * 0.036 * smoothstep(0.0, 0.8, rawDist) * (0.2 + 0.8 * live);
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

  // Beer-Lambert exponential absorption (R fastest, G mid, B slowest)
  vec3 shallowTint = mix(uShallowScatter, vec3(0.26, 0.78, 0.64), uBoilAmt * 0.55);
  vec3 deepTint = mix(uDeepScatter, vec3(0.11, 0.34, 0.36), uBoilAmt * 0.45);
  float absorbScale = mix(1.75, 0.52, uClarity);
  vec3 sigma = vec3(0.48, 0.19, 0.11) * absorbScale;
  vec3 transmittance = exp(-sigma * optDepth);
  vec3 bgCol = texture2D(uSceneColor, refrUV).rgb;
  vec3 bodyScatter = mix(shallowTint, deepTint, 1.0 - exp(-optDepth * 0.36));
  vec3 refracted = mix(bodyScatter, bgCol * vec3(0.92, 0.99, 1.02), transmittance);

  // Subtle subsurface turquoise glow through wave crests
  float sss = pow(clamp(dot(V, -L + N * 0.45), 0.0, 1.0), 3.0) * (0.25 + 0.75 * vWaveCrest) * live;
  refracted += shallowTint * sss * 0.34;

  // Real planar mirror reflection sampled via projective matrix
  vec3 skyRefl = mix(uSkyHorizon, uSkyZenith, pow(clamp(reflect(-V, N).y, 0.0, 1.0), 0.55));
  vec3 reflCol = skyRefl;
  if (uHasReflect > 0.5 && vReflClip.w > 0.001) {
    vec2 reflUV = (vReflClip.xy / vReflClip.w) * 0.5 + 0.5;
    reflUV += vec2(N.x, N.z) * 0.042 * (0.15 + 0.85 * live);
    if (reflUV.x > 0.001 && reflUV.x < 0.999 && reflUV.y > 0.001 && reflUV.y < 0.999) {
      vec3 planar = texture2D(uReflectMap, reflUV).rgb;
      float edgeFade = smoothstep(0.0, 0.05, min(min(reflUV.x, 1.0 - reflUV.x), min(reflUV.y, 1.0 - reflUV.y)));
      reflCol = mix(skyRefl, planar, edgeFade);
    }
  }

  // Schlick Fresnel
  float F0 = mix(0.035, 0.16, uFreezeAmt);
  float ndotv = max(dot(N, V), 0.0);
  float fresnel = F0 + (1.0 - F0) * pow(1.0 - ndotv, 4.0);
  fresnel = clamp(fresnel * mix(0.92, 1.0, uFreezeAmt), 0.0, 0.88);
  // Keep very shallow edges slightly clearer
  fresnel *= mix(0.35, 1.0, smoothstep(0.0, 0.45, refrDist));

  vec3 col = mix(refracted, reflCol, fresnel);

  // Dual-lobe crisp sun specular
  vec3 H = normalize(L + V);
  float ndoth = max(dot(N, H), 0.0);
  float specTight = pow(ndoth, mix(260.0, 90.0, uFreezeAmt)) * 1.45;
  float specBroad = pow(ndoth, 36.0) * 0.16;
  col += uSunColor * (specTight + specBroad) * mix(1.0, 0.55, uFreezeAmt);

  // Shoreline & obstacle depth-based lacy foam + dynamic wake/plunge foam
  float fn1 = foamNoise(p * 2.8 + vec2(t * 0.45, -t * 0.35));
  float fn2 = foamNoise(p * 6.4 - vec2(t * 0.62, t * 0.51));
  float fn = fn1 * 0.58 + fn2 * 0.42;
  float lap = sin(refrDist * 14.0 - t * 2.9) * 0.5 + 0.5;
  float shoreBand = 1.0 - smoothstep(0.0, 0.58, refrDist);
  float lacy = smoothstep(0.32, 0.72, shoreBand * (0.48 + 0.62 * lap) + (fn - 0.5) * 0.45);
  float contactRim = (1.0 - smoothstep(0.0, 0.075, refrDist)) * (0.62 + 0.38 * fn);
  float shoreMask = max(lacy * 0.78, contactRim * 0.88) * smoothstep(0.0, 0.012, rawDist);

  float ripFoam = rip.a * (0.62 + 0.38 * fn);
  float boilFoam = uBoilAmt * smoothstep(0.58, 0.86, fn2 * foamNoise(p * 7.5 + t * 2.4)) * 0.75;
  float totalFoam = clamp(max(shoreMask, ripFoam * 0.94) + boilFoam, 0.0, 0.94);
  vec3 foamCol = mix(vec3(0.86, 0.95, 0.98), vec3(1.0), 0.55) * mix(0.45, 1.05, clamp(uSunDir.y * 1.4 + 0.35, 0.0, 1.0));
  col = mix(col, foamCol, totalFoam);

  // Scheme C Freeze phase: translucent ice sheet with procedural Voronoi cracks
  if (uFreezeAmt > 0.01) {
    vec2 vor = voronoi(p * 0.92);
    float crackMain = 1.0 - smoothstep(0.0, 0.048, vor.y);
    float crackSub = (1.0 - smoothstep(0.0, 0.032, voronoi(p * 2.35 + 4.1).y)) * 0.5;
    float frost = foamNoise(p * 3.1) * 0.55 + foamNoise(p * 8.4) * 0.25;
    vec3 iceBase = mix(vec3(0.62, 0.86, 0.95), vec3(0.88, 0.96, 1.0), frost);
    float iceCover = uFreezeAmt * (0.38 + 0.28 * frost + 0.25 * shoreMask);
    col = mix(col, iceBase, clamp(iceCover, 0.0, 0.76));
    col += vec3(0.92, 0.98, 1.0) * (crackMain + crackSub) * uFreezeAmt * 0.72;
  }

  // Soft shoreline edge alpha fade so intersection is razor-smooth
  float alpha = smoothstep(0.0, 0.06, rawDist);
  alpha = max(alpha, totalFoam * 0.9);
  alpha = max(alpha, uFreezeAmt * 0.82);

  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.98));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const VOXEL_WATER_VERT = /* glsl */ `
attribute vec4 aWaterMeta; // (depth, flow, isTop, foam)
varying vec3 vWPos;
varying vec3 vWNorm;
varying vec4 vMeta;

void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWPos = wp.xyz;
  vWNorm = normalize(mat3(modelMatrix) * normal);
  vMeta = aWaterMeta;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const VOXEL_WATER_FRAG = /* glsl */ `
uniform float uTime;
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

varying vec3 vWPos;
varying vec3 vWNorm;
varying vec4 vMeta;

void main() {
  if (uClipSign != 0.0 && (vWPos.y - uClipY) * uClipSign < 0.0) discard;

  vec3 N = normalize(vWNorm);
  vec3 V = normalize(cameraPosition - vWPos);
  vec3 L = normalize(uSunDir);
  if (!gl_FrontFacing) N = -N;

  float depth = vMeta.x;
  float fl = vMeta.y;
  float isTop = vMeta.z;
  float foamIn = vMeta.w;

  float live = 1.0 - uFreezeAmt;
  float t = uTime * live;

  // Depth-based turquoise -> indigo tint
  float dT = clamp(depth / 6.0, 0.0, 1.0);
  vec3 shallow = mix(uShallowScatter * 1.12, vec3(0.30, 0.80, 0.65), uBoilAmt * 0.5);
  vec3 deep = mix(uDeepScatter * 1.15, vec3(0.12, 0.36, 0.38), uBoilAmt * 0.45);
  vec3 col = mix(shallow, deep, pow(dT, 0.72));

  // Stylized stepped micro-voxel ripple lines on top face / downward streaks on waterfall sides
  float pattern = 0.0;
  if (isTop > 0.5) {
    vec2 cell = fract(vWPos.xz);
    float edge = smoothstep(0.93, 0.99, max(max(cell.x, 1.0 - cell.x), max(cell.y, 1.0 - cell.y))) * 0.085;
    float rip = sin(vWPos.x * 3.8 + t * 2.8) * cos(vWPos.z * 3.6 - t * 2.3) * 0.5 + 0.5;
    float rip2 = sin(vWPos.x * 7.2 - vWPos.z * 6.4 + t * 3.4) * 0.5 + 0.5;
    pattern = smoothstep(0.58, 0.92, rip * 0.6 + rip2 * 0.4) * 0.18 + edge;
  } else {
    float streak = sin(vWPos.x * 9.0 + vWPos.z * 9.0 + sin(vWPos.y * 2.2) * 1.2) * 0.5 + 0.5;
    float fallWave = sin(vWPos.y * 6.5 + t * (9.5 + fl * 6.0)) * 0.5 + 0.5;
    pattern = smoothstep(0.45, 0.88, streak * 0.6 + fallWave * 0.4) * (0.28 + 0.42 * fl);
  }

  // Fresnel sky reflection & crisp sun specular
  float fresnel = 0.06 + 0.94 * pow(1.0 - max(dot(N, V), 0.0), 3.6);
  vec3 skyCol = mix(uSkyHorizon, uSkyZenith, 0.42);
  col = mix(col, skyCol, fresnel * 0.52);

  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0), 72.0) * 0.85;
  col += uSunColor * spec;
  col += vec3(0.88, 0.97, 1.0) * (pattern + foamIn * 0.36);

  // Subtle freeze frost overlay
  if (uFreezeAmt > 0.01) {
    vec2 g = abs(fract(vWPos.xz * 1.5) - 0.5);
    float crack = step(0.46, max(g.x, g.y));
    col = mix(col, vec3(0.78, 0.94, 1.0) + crack * 0.18, uFreezeAmt * 0.68);
  }

  // Directional shade for crisp 3D volume contrast
  float lit = 0.68 + 0.32 * max(dot(N, L), 0.0);
  col *= lit;

  float alpha = mix(0.68, 0.88, clamp(dT * 0.65 + foamIn * 0.3 + uFreezeAmt * 0.25, 0.0, 1.0));
  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const WATERFALL_VERT = /* glsl */ `
uniform float uTime;
varying vec2 vUv;
varying vec3 vWPos;
varying vec3 vWNorm;

void main() {
  vUv = uv;
  vec3 p = position;
  float wave = sin(uv.y * 12.0 - uTime * 9.5 + uv.x * 6.0) * 0.06 * sin(uv.x * 3.14159);
  p.z += wave;
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vWPos = wp.xyz;
  vWNorm = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const WATERFALL_FRAG = /* glsl */ `
uniform float uTime;
uniform float uFlowAlpha;
uniform float uFreezeAmt;
uniform float uClipY;
uniform float uClipSign;
uniform vec3 uShallowScatter;
uniform vec3 uSunColor;
varying vec2 vUv;
varying vec3 vWPos;
varying vec3 vWNorm;

float wNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453);
  float b = fract(sin(dot(i + vec2(1.0, 0.0), vec2(127.1, 311.7))) * 43758.5453);
  float c = fract(sin(dot(i + vec2(0.0, 1.0), vec2(127.1, 311.7))) * 43758.5453);
  float d = fract(sin(dot(i + vec2(1.0, 1.0), vec2(127.1, 311.7))) * 43758.5453);
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

void main() {
  if (uClipSign != 0.0 && (vWPos.y - uClipY) * uClipSign < 0.0) discard;
  if (uFlowAlpha <= 0.01) discard;

  float t = uTime * (1.0 - uFreezeAmt * 0.96);
  vec2 uv1 = vec2(vUv.x * 5.2, vUv.y * 2.6 + t * 2.45);
  vec2 uv2 = vec2(vUv.x * 9.8 + 1.7, vUv.y * 4.4 + t * 3.8);
  float s1 = wNoise(uv1);
  float s2 = wNoise(uv2);
  float streak = s1 * 0.58 + s2 * 0.42;

  // Soft edges at sides, bright aerated lip at top & churning plunge at bottom
  float sideFade = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
  float topLip = smoothstep(0.76, 1.0, vUv.y) * 0.85;
  float botFoam = smoothstep(0.24, 0.0, vUv.y) * 0.95;

  vec3 waterCol = mix(uShallowScatter * 1.18, vec3(0.92, 0.98, 1.0), smoothstep(0.42, 0.78, streak + topLip * 0.45 + botFoam * 0.55));
  if (uFreezeAmt > 0.01) {
    waterCol = mix(waterCol, vec3(0.84, 0.95, 1.0), uFreezeAmt * 0.72);
  }
  waterCol += uSunColor * 0.12;

  float alpha = sideFade * (0.48 + 0.46 * streak + topLip * 0.35 + botFoam * 0.35) * uFlowAlpha;
  gl_FragColor = vec4(waterCol, clamp(alpha, 0.0, 0.92));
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
uniform vec3 uShallowScatter;
uniform vec3 uDeepScatter;
uniform vec3 uSunColor;
varying vec3 vWPos;
varying vec2 vUv;

void main() {
  float depth = clamp(-vWPos.y / 6.8, 0.0, 1.0);
  vec3 col = mix(uShallowScatter * 1.05, uDeepScatter * 0.92, pow(depth, 0.78));

  // Subtle animated light rays slicing down the cross-section glass
  float ray = sin(vWPos.x * 1.65 + vWPos.y * 0.75 + uTime * 1.1) * 0.5 + 0.5;
  ray = pow(ray, 3.0) * (1.0 - depth) * 0.24;
  col += uSunColor * ray;

  // Crisp glowing top waterline meniscus
  float meniscus = smoothstep(0.955, 0.995, vUv.y);
  col += vec3(0.75, 0.97, 1.0) * meniscus * 0.75;

  // Frosted ice rim near top when frozen
  if (uFreezeAmt > 0.01) {
    float iceRim = smoothstep(0.88, 0.99, vUv.y);
    col = mix(col, vec3(0.86, 0.96, 1.0), iceRim * uFreezeAmt * 0.85);
  }

  float alpha = mix(0.28, 0.58, pow(depth, 0.65)) * mix(1.25, 0.78, uClarity);
  alpha = max(alpha, meniscus * 0.85);
  gl_FragColor = vec4(col, clamp(alpha, 0.18, 0.76));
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

function createSharedSurfaceUniforms(wetTexture) {
  return {
    uTime: { value: 0 },
    uLagoonY: { value: LAGOON_Y },
    uCausticsOn: { value: 1.0 },
    uSunDir: { value: new THREE.Vector3(0.56, 0.72, 0.42).normalize() },
    uSunColor: { value: new THREE.Color(0xfff5e4) },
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
  mat.customProgramCacheKey = () => 'water-lab-std-v1';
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
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform float uClipY;
        uniform float uClipSign;
        uniform sampler2D uWetMap;
        uniform vec4 uWetBounds;
        uniform vec2 uWetYRange;
        uniform float uWetEnabled;
        uniform float uFreezeAmt;
        varying vec3 vWlPos;
        varying vec3 vWlNorm;

        float wlCausticCell(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          float md = 8.0;
          float md2 = 8.0;
          for (int y = -1; y <= 1; y++) {
            for (int x = -1; x <= 1; x++) {
              vec2 g = vec2(float(x), float(y));
              vec2 o = fract(sin(vec2(dot(i + g, vec2(127.1, 311.7)), dot(i + g, vec2(269.5, 183.3)))) * 43758.5453);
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
        // Subtle moss-damp tint along submerged stone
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
        if (uCausticsOn > 0.01 && vWlPos.y < uLagoonY + 0.04) {
          float sub = max(0.0, uLagoonY - vWlPos.y);
          float inLagoon = smoothstep(-1.4, -0.8, vWlPos.z) * smoothstep(10.6, 10.0, vWlPos.z)
                         * smoothstep(-11.4, -10.8, vWlPos.x) * smoothstep(11.4, 10.8, vWlPos.x);
          float mask = smoothstep(0.0, 0.14, sub) * exp(-sub * 0.18) * inLagoon;
          if (mask > 0.005) {
            vec2 proj = vWlPos.xz + uSunDir.xz * (sub / max(0.35, abs(uSunDir.y))) * 0.42;
            vec3 wn = normalize(vWlNorm);
            float upFace = pow(clamp(dot(wn, vec3(0.0, 1.0, 0.0)), 0.0, 1.0), 1.25);
            // Avoid harsh vertical stretching on upright walls by drifting vertically
            vec2 sideProj = proj + vec2(vWlPos.y * 0.55 + sin(vWlPos.y * 2.2 + uTime) * 0.18, vWlPos.y * 0.35) * (1.0 - upFace);
            float c1 = wlCausticCell(sideProj * 0.95 + vec2(uTime * 0.22, -uTime * 0.16));
            float c2 = wlCausticCell(sideProj * 1.38 - vec2(uTime * 0.18, uTime * 0.24) + 3.7);
            float caust = pow(clamp(c1 * 0.6 + c2 * 0.55, 0.0, 1.0), 1.65);
            float facing = upFace + (1.0 - upFace) * 0.18;
            float strength = uCausticsOn * mask * facing * (1.0 - uFreezeAmt * 0.65) * 1.05;
            reflectedLight.directDiffuse += mix(vec3(0.55, 0.96, 1.0), uSunColor, 0.45) * caust * strength;
          }
        }`
      );
  };
  return mat;
}

/* ============================================================================
 * PARTICLE POOL (SPRAY, STEAM, FIRE, BUBBLES)
 * ========================================================================== */

function createSoftCircleTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.45, 'rgba(255,255,255,0.72)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

class ParticleSystem {
  constructor(maxCount, texture, blending = THREE.NormalBlending) {
    this.max = maxCount;
    this.pos = new Float32Array(maxCount * 3);
    this.vel = new Float32Array(maxCount * 3);
    this.col = new Float32Array(maxCount * 3);
    this.size = new Float32Array(maxCount);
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
    this.posAttr.setUsage(THREE.DynamicDrawUsage);
    this.colAttr.setUsage(THREE.DynamicDrawUsage);
    this.sizeAttr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', this.posAttr);
    geo.setAttribute('color', this.colAttr);
    geo.setAttribute('aSize', this.sizeAttr);

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: texture },
        uClipY: { value: LAGOON_Y },
        uClipSign: { value: 0.0 },
      },
      vertexShader: /* glsl */ `
        attribute float aSize;
        varying vec3 vColor;
        varying vec3 vWPos;
        void main() {
          vColor = color;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWPos = wp.xyz;
          vec4 mv = viewMatrix * wp;
          gl_PointSize = clamp(aSize * (280.0 / max(1.0, -mv.z)), 0.0, 72.0);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap;
        uniform float uClipY;
        uniform float uClipSign;
        varying vec3 vColor;
        varying vec3 vWPos;
        void main() {
          if (uClipSign != 0.0 && (vWPos.y - uClipY) * uClipSign < 0.0) discard;
          vec4 t = texture2D(uMap, gl_PointCoord);
          if (t.a < 0.04) discard;
          gl_FragColor = vec4(vColor, t.a * 0.72);
        }
      `,
      transparent: true,
      depthWrite: false,
      vertexColors: true,
      blending,
    });

    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 14;
    this.material = mat;
    this.geometry = geo;
  }

  spawn(x, y, z, vx, vy, vz, r, g, b, sz, lifeSec, grav = -6.0) {
    const i = this.cursor;
    this.cursor = (this.cursor + 1) % this.max;
    const o = i * 3;
    this.pos[o] = x; this.pos[o + 1] = y; this.pos[o + 2] = z;
    this.vel[o] = vx; this.vel[o + 1] = vy; this.vel[o + 2] = vz;
    this.col[o] = r; this.col[o + 1] = g; this.col[o + 2] = b;
    this.size[i] = sz;
    this.life[i] = lifeSec;
    this.maxLife[i] = lifeSec;
    this.gravity[i] = grav;
  }

  update(dt) {
    const { pos, vel, size, life, maxLife, gravity, max } = this;
    for (let i = 0; i < max; i += 1) {
      if (life[i] <= 0) continue;
      life[i] -= dt;
      const o = i * 3;
      if (life[i] <= 0) {
        pos[o + 1] = -999;
        size[i] = 0;
        continue;
      }
      vel[o + 1] += gravity[i] * dt;
      pos[o] += vel[o] * dt;
      pos[o + 1] += vel[o + 1] * dt;
      pos[o + 2] += vel[o + 2] * dt;
      const frac = life[i] / maxLife[i];
      if (gravity[i] > 0) {
        // Rising steam expands slightly then fades
        size[i] *= 1.0 + dt * 0.45;
      } else {
        size[i] *= Math.max(0.92, 0.99 - (1 - frac) * 0.04);
      }
    }
    this.posAttr.needsUpdate = true;
    this.colAttr.needsUpdate = true;
    this.sizeAttr.needsUpdate = true;
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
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
      setPhase: (p) => this.setPhase(p),
      setPhaseInstant: (p) => { this.setPhase(p); this.freezeAmt = p === 'ice' ? 1 : 0; this.boilAmt = p === 'boil' ? 1 : 0; },
      setCutaway: (c) => this.setCutaway(c),
      setGateClosed: (g) => this.setGateClosed(g),
      setInfoOpen: (o) => this._setInfoOpen(o),
      setDrawerOpen: (o) => this._setDrawerOpen(o),
      pourAtFire: () => this.voxelFluid.pourAt(FIRE_CELL.gx, FIRE_CELL.gy + 1, FIRE_CELL.gz, 6.0),
      getState: () => ({ ...this.state, isUnderwater: this.isUnderwater, totalSpill: this.voxelFluid.totalSpill, baselineReady: this.baselineReady }),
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

    this.sharedUniforms = createSharedSurfaceUniforms(this.voxelFluid.wetTexture);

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
        varying vec2 vUv;
        varying vec3 vWPos;
        void main() {
          if (uClipSign != 0.0 && (vWPos.y - uClipY) * uClipSign < 0.0) discard;
          vec3 bot = vec3(0.06, 0.24, 0.20);
          vec3 top = vec3(0.20, 0.56, 0.38);
          vec3 col = mix(bot, top, vUv.y);
          float shade = 0.65 + 0.35 * vUv.y;
          gl_FragColor = vec4(col * shade, 1.0);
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
    // 1. Optical Continuous Lagoon Mesh (Scheme A & C)
    const lagoonGeo = new THREE.PlaneGeometry(RIP_W, RIP_D, 110, 68);
    lagoonGeo.rotateX(-Math.PI / 2);
    this.opticalUniforms = {
      uTime: { value: 0 },
      uLagoonY: { value: LAGOON_Y },
      uNear: { value: this.camera.near },
      uFar: { value: this.camera.far },
      uClarity: { value: this.state.clarity },
      uWaveAmp: { value: this.state.waveAmp },
      uFreezeAmt: { value: 0 },
      uBoilAmt: { value: 0 },
      uHasReflect: { value: 1 },
      uResolution: { value: new THREE.Vector2(1280, 720) },
      uSunDir: { value: new THREE.Vector3(0.56, 0.72, 0.42).normalize() },
      uSunColor: { value: new THREE.Color(0xfff5e4) },
      uSkyHorizon: { value: new THREE.Color(0xb9dff2) },
      uSkyZenith: { value: new THREE.Color(0x276fb3) },
      uShallowScatter: { value: new THREE.Color(0x2ac4b8) },
      uDeepScatter: { value: new THREE.Color(0x062f4f) },
      uUwFogColor: { value: new THREE.Color(0x0c5b73) },
      uSceneColor: { value: null },
      uSceneDepth: { value: null },
      uReflectMap: { value: null },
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
      side: THREE.DoubleSide,
    });
    this.opticalLagoonMesh = new THREE.Mesh(lagoonGeo, this.opticalLagoonMat);
    this.opticalLagoonMesh.position.set((RIP_MIN_X + RIP_MAX_X) * 0.5, LAGOON_Y, (RIP_MIN_Z + RIP_MAX_Z) * 0.5);
    this.opticalLagoonMesh.renderOrder = 6;
    this.scene.add(this.opticalLagoonMesh);

    // 2. Scheme A static optical upper/mid spring pools (when voxel sim isn't active)
    this.schemeAPoolsGroup = new THREE.Group();
    const poolMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: this.sharedUniforms.uTime,
        uShallowScatter: this.opticalUniforms.uShallowScatter,
        uDeepScatter: this.opticalUniforms.uDeepScatter,
        uSkyHorizon: this.opticalUniforms.uSkyHorizon,
        uSunDir: this.opticalUniforms.uSunDir,
        uSunColor: this.opticalUniforms.uSunColor,
        uClipY: this.sharedUniforms.uClipY,
        uClipSign: this.sharedUniforms.uClipSign,
      },
      vertexShader: /* glsl */ `
        varying vec3 vWPos;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uShallowScatter;
        uniform vec3 uDeepScatter;
        uniform vec3 uSkyHorizon;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform float uClipY;
        uniform float uClipSign;
        varying vec3 vWPos;
        varying vec2 vUv;
        void main() {
          if (uClipSign != 0.0 && (vWPos.y - uClipY) * uClipSign < 0.0) discard;
          vec3 V = normalize(cameraPosition - vWPos);
          float r = sin(vWPos.x * 4.5 + uTime * 3.0) * cos(vWPos.z * 4.8 - uTime * 2.4) * 0.5 + 0.5;
          vec3 N = normalize(vec3((r - 0.5) * 0.25, 1.0, (r - 0.5) * 0.25));
          float fres = 0.08 + 0.72 * pow(1.0 - max(dot(N, V), 0.0), 3.2);
          vec3 col = mix(uShallowScatter * 1.15, uSkyHorizon, fres * 0.6);
          float edge = smoothstep(0.0, 0.09, min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y)));
          col = mix(vec3(0.92, 0.98, 1.0), col, edge);
          col += uSunColor * pow(max(dot(N, normalize(uSunDir + V)), 0.0), 96.0) * 1.1;
          gl_FragColor = vec4(col, 0.80);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const upPool = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 4.0), poolMat);
    upPool.rotation.x = -Math.PI / 2;
    upPool.position.set(0.0, 4.65, -8.0);
    this.schemeAPoolsGroup.add(upPool);
    const midPool = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 3.0), poolMat);
    midPool.rotation.x = -Math.PI / 2;
    midPool.position.set(0.0, 2.55, -3.5);
    this.schemeAPoolsGroup.add(midPool);
    this.scene.add(this.schemeAPoolsGroup);

    // 3. Multi-layer Volumetric Waterfalls (arched curved parabolic ribbons + plunge foam collar)
    this.waterfallGroup = new THREE.Group();
    const buildArchedCurtain = (width, height, archOut) => {
      const geo = new THREE.PlaneGeometry(width, height, 12, 18);
      const pos = geo.getAttribute('position');
      for (let i = 0; i < pos.count; i += 1) {
        const y = pos.getY(i); // +h/2 (top) to -h/2 (bottom)
        const t = (height * 0.5 - y) / height; // 0 at lip -> 1 at bottom
        const z = Math.sqrt(Math.max(0, t)) * archOut;
        pos.setZ(i, z);
      }
      geo.computeVertexNormals();
      return geo;
    };

    this.wfUpperMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: this.sharedUniforms.uTime,
        uFlowAlpha: { value: 0.92 },
        uFreezeAmt: { value: 0 },
        uClipY: this.sharedUniforms.uClipY,
        uClipSign: this.sharedUniforms.uClipSign,
        uShallowScatter: this.opticalUniforms.uShallowScatter,
        uSunColor: this.opticalUniforms.uSunColor,
      },
      vertexShader: WATERFALL_VERT,
      fragmentShader: WATERFALL_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.wfLowerMat = this.wfUpperMat.clone();
    this.wfLowerMat.uniforms = {
      uTime: this.sharedUniforms.uTime,
      uFlowAlpha: { value: 0.95 },
      uFreezeAmt: { value: 0 },
      uClipY: this.sharedUniforms.uClipY,
      uClipSign: this.sharedUniforms.uClipSign,
      uShallowScatter: this.opticalUniforms.uShallowScatter,
      uSunColor: this.opticalUniforms.uSunColor,
    };

    // Upper cascade: 2 layered ribbons (y = 4.35 -> 2.15, z = -5.85 -> -4.7)
    const upGeoA = buildArchedCurtain(2.05, 2.25, 0.95);
    const upGeoB = buildArchedCurtain(1.65, 2.25, 1.15);
    const upMeshA = new THREE.Mesh(upGeoA, this.wfUpperMat);
    upMeshA.position.set(0, 3.3, -5.8);
    const upMeshB = new THREE.Mesh(upGeoB, this.wfUpperMat);
    upMeshB.position.set(0, 3.3, -5.72);
    this.waterfallGroup.add(upMeshA, upMeshB);

    // Lower main cascade: 3 layered curved ribbons (y = 2.2 -> LAGOON_Y - 0.05)
    const loGeoA = buildArchedCurtain(2.15, 2.52, 1.05);
    const loGeoB = buildArchedCurtain(1.75, 2.52, 1.28);
    const loGeoC = buildArchedCurtain(1.30, 2.52, 0.78);
    const loMeshA = new THREE.Mesh(loGeoA, this.wfLowerMat);
    loMeshA.position.set(0, 1.06, -1.7);
    const loMeshB = new THREE.Mesh(loGeoB, this.wfLowerMat);
    loMeshB.position.set(0, 1.06, -1.62);
    const loMeshC = new THREE.Mesh(loGeoC, this.wfLowerMat);
    loMeshC.position.set(0, 1.06, -1.78);
    this.waterfallGroup.add(loMeshA, loMeshB, loMeshC);

    // Churning bottom white foam ring at lagoon plunge
    const ringGeo = new THREE.RingGeometry(0.15, 1.75, 32);
    ringGeo.rotateX(-Math.PI / 2);
    this.plungeFoamMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: this.sharedUniforms.uTime,
        uAlpha: { value: 0.9 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uAlpha;
        varying vec2 vUv;
        void main() {
          vec2 p = vUv * 2.0 - 1.0;
          float r = length(p);
          float a = atan(p.y, p.x);
          float wave = sin(r * 18.0 - uTime * 7.5 + sin(a * 6.0) * 1.4) * 0.5 + 0.5;
          float mask = smoothstep(1.0, 0.25, r) * (0.45 + 0.55 * wave);
          gl_FragColor = vec4(0.92, 0.98, 1.0, mask * uAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
    });
    this.plungeFoamMesh = new THREE.Mesh(ringGeo, this.plungeFoamMat);
    this.plungeFoamMesh.position.set(0, LAGOON_Y + 0.05, -0.55);
    this.plungeFoamMesh.renderOrder = 8;
    this.waterfallGroup.add(this.plungeFoamMesh);
    this.scene.add(this.waterfallGroup);

    // 4. Scheme B & C 3D Voxel Fluid Mesh
    this.voxelWaterUniforms = {
      uTime: this.sharedUniforms.uTime,
      uClipY: this.sharedUniforms.uClipY,
      uClipSign: this.sharedUniforms.uClipSign,
      uFreezeAmt: { value: 0 },
      uBoilAmt: { value: 0 },
      uSunDir: this.opticalUniforms.uSunDir,
      uSunColor: this.opticalUniforms.uSunColor,
      uSkyHorizon: this.opticalUniforms.uSkyHorizon,
      uSkyZenith: this.opticalUniforms.uSkyZenith,
      uShallowScatter: this.opticalUniforms.uShallowScatter,
      uDeepScatter: this.opticalUniforms.uDeepScatter,
    };
    this.voxelWaterMat = new THREE.ShaderMaterial({
      uniforms: this.voxelWaterUniforms,
      vertexShader: VOXEL_WATER_VERT,
      fragmentShader: VOXEL_WATER_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.voxelWaterMesh = new THREE.Mesh(this.voxelFluid.geometry, this.voxelWaterMat);
    this.voxelWaterMesh.renderOrder = 7;
    this.voxelWaterMesh.frustumCulled = false;
    this.scene.add(this.voxelWaterMesh);

    // 5. Aquarium Cutaway Front Cross-Section Water Slab (at z = CUTAWAY_Z)
    this.cutawaySlabUniforms = {
      uTime: this.sharedUniforms.uTime,
      uClarity: this.opticalUniforms.uClarity,
      uFreezeAmt: { value: 0 },
      uShallowScatter: this.opticalUniforms.uShallowScatter,
      uDeepScatter: this.opticalUniforms.uDeepScatter,
      uSunColor: this.opticalUniforms.uSunColor,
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
    this.softTex = createSoftCircleTexture();
    this.particles = new ParticleSystem(720, this.softTex, THREE.NormalBlending);
    this.scene.add(this.particles.points);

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

    // Marine snow drifting particles inside the lagoon volume
    const snowCount = 240;
    const snowPos = new Float32Array(snowCount * 3);
    for (let i = 0; i < snowCount; i += 1) {
      snowPos[i * 3] = -9.5 + hash3(i, 21, 1) * 19.0;
      snowPos[i * 3 + 1] = -6.5 + hash3(i, 22, 2) * 6.2;
      snowPos[i * 3 + 2] = -0.4 + hash3(i, 23, 3) * 10.0;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
    this.marineSnowMat = new THREE.PointsMaterial({
      color: 0xcffaff,
      size: 0.12,
      map: this.softTex,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.marineSnow = new THREE.Points(snowGeo, this.marineSnowMat);
    this.marineSnow.visible = false;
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

    this.opticalUniforms.uSceneColor.value = this.refractRT.texture;
    this.opticalUniforms.uSceneDepth.value = this.refractRT.depthTexture;
    this.opticalUniforms.uReflectMap.value = this.reflectRT.texture;
    this.opticalUniforms.uResolution.value.set(rw, rh);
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
    this.opticalUniforms.uResolution.value.set(rw, rh);
  }

  _prewarm() {
    this.voxelFluid.seedUpperPools();
    for (let i = 0; i < 85; i += 1) {
      this.voxelFluid.step(1 / 45, true, 0, true);
    }
    this.voxelFluid.rebuildMesh(true, this.state.cutaway);
    // Seed initial plunge ripples so frame 0 looks alive
    for (let i = 0; i < 36; i += 1) {
      this.ripple.disturb((hash3(i, 1, 9) - 0.5) * 1.6, -0.45 + hash3(i, 2, 8) * 0.4, 0.22, 0.65, 0.35);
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
      this.voxelFluid.rebuildMesh(false, this.state.cutaway);
    } else if (scheme === 'c' && prev === 'b') {
      this.voxelFluid.clearLagoonVoxel();
      this.voxelFluid.seedUpperPools();
      this.voxelFluid.rebuildMesh(true, this.state.cutaway);
    } else if (scheme === 'c' && (prev === 'a' || prev === 'baseline')) {
      this.voxelFluid.clearLagoonVoxel();
      this.voxelFluid.seedUpperPools();
      this.voxelFluid.rebuildMesh(true, this.state.cutaway);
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
      this.voxelFluid.rebuildMesh(this.state.scheme === 'c', this.state.cutaway);
    }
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
    this.voxelFluid.rebuildMesh(this.state.scheme !== 'b', this.state.cutaway);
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

    // Caustics & wetness settings per scheme
    this.sharedUniforms.uCausticsOn.value = s === 'baseline' ? 0.0 : s === 'b' ? 0.32 : 1.0;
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
    this.renderer.toneMappingExposure = p.exposure;

    this.skyUniforms.uZenith.value.copy(p.skyZenith);
    this.skyUniforms.uHorizon.value.copy(p.skyHorizon);
    this.skyUniforms.uGround.value.copy(p.skyGround);
    this.skyUniforms.uSunDir.value.copy(p.sunDir);
    this.skyUniforms.uSunGlow.value.copy(p.sunGlow);
    this.skyUniforms.uStars.value = p.stars;

    this.sharedUniforms.uSunDir.value.copy(p.sunDir);
    this.sharedUniforms.uSunColor.value.copy(p.sunColor);

    this.opticalUniforms.uSunDir.value.copy(p.sunDir);
    this.opticalUniforms.uSunColor.value.copy(p.sunColor);
    this.opticalUniforms.uSkyHorizon.value.copy(p.skyHorizon);
    this.opticalUniforms.uSkyZenith.value.copy(p.skyZenith);
    this.opticalUniforms.uShallowScatter.value.copy(p.shallowScatter);
    this.opticalUniforms.uDeepScatter.value.copy(p.deepScatter);
    this.opticalUniforms.uUwFogColor.value.copy(p.uwFogColor);

    this.godRayMat.uniforms.uColor.value.copy(p.sunColor).lerp(new THREE.Color(0x8ff5ff), 0.55);
    this.godRayMat.uniforms.uIntensity.value = t === 'night' ? 0.14 : t === 'dusk' ? 0.22 : 0.28;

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
    const clarityVal = document.getElementById('wl-clarity-val');
    clarityInput?.addEventListener('input', () => {
      this.state.clarity = parseFloat(clarityInput.value);
      this.opticalUniforms.uClarity.value = this.state.clarity;
      const pct = `${Math.round(this.state.clarity * 100)}%`;
      if (clarityVal) clarityVal.textContent = pct;
      clarityInput.setAttribute('aria-valuetext', `水清澈度 ${pct}`);
      this._updateUnderwaterAtmosphere(true);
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

  _spawnSplash(x, y, z, count, speed = 2.6) {
    for (let i = 0; i < count; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const r = (0.3 + Math.random() * 0.7) * speed;
      this.particles.spawn(
        x + (Math.random() - 0.5) * 0.35,
        y,
        z + (Math.random() - 0.5) * 0.35,
        Math.cos(a) * r,
        (0.65 + Math.random() * 0.75) * speed,
        Math.sin(a) * r,
        0.92, 0.98, 1.0,
        0.18 + Math.random() * 0.16,
        0.45 + Math.random() * 0.35,
        -9.2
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
        // Gentle radial push away from main waterfall plunge
        const dxW = b.pos.x;
        const dzW = b.pos.z + 0.55;
        const dW = Math.hypot(dxW, dzW);
        if (dW < 3.6 && b.density < 1.0 && this.state.scheme !== 'baseline') {
          const push = (1.0 - dW / 3.6) * 2.2;
          b.vel.x += (dxW / Math.max(0.2, dW)) * push * dt;
          b.vel.z += (dzW / Math.max(0.2, dW)) * push * dt;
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
      if (Math.random() < 0.28) {
        this.particles.spawn(
          nx + (Math.random() - 0.5) * 0.4,
          LAGOON_Y + 0.08,
          nz + (Math.random() - 0.5) * 0.4,
          (Math.random() - 0.5) * 1.1,
          1.1 + Math.random() * 1.0,
          (Math.random() - 0.5) * 1.1,
          0.95, 0.99, 1.0,
          0.16,
          0.38,
          -8.5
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
    if (this.state.fireLit) {
      const flick = 0.86 + 0.22 * Math.sin(this.simTime * 17.0) + 0.12 * Math.cos(this.simTime * 29.0);
      this.flameOuter.scale.set(0.85 * flick, 1.55 * flick, 0.85 * flick);
      this.flameOuter.rotation.y = this.simTime * 2.5;
      this.flameInner.scale.set(0.72 * flick, 1.32 * flick, 0.72 * flick);
      this.flameInner.rotation.y = -this.simTime * 3.2;
      this.fireLight.intensity = (this.state.time === 'night' ? 12.0 : 7.5) * flick;
      this.coalMat.emissiveIntensity = 1.8 + flick * 0.8;

      if (Math.random() < 0.45) {
        this.particles.spawn(
          FIRE_POS.x + (Math.random() - 0.5) * 0.28,
          FIRE_POS.y + 0.55,
          FIRE_POS.z + (Math.random() - 0.5) * 0.28,
          (Math.random() - 0.5) * 0.35,
          1.4 + Math.random() * 1.2,
          (Math.random() - 0.5) * 0.35,
          1.0, 0.58 + Math.random() * 0.35, 0.18,
          0.14,
          0.65,
          0.8
        );
      }

      // Check voxel water contact in Scheme B & C -> extinguish with huge steam burst!
      if ((this.state.scheme === 'b' || this.state.scheme === 'c') && this.voxelFluid.getFireWaterContact() > 0.08) {
        this.state.fireLit = false;
        this.flameOuter.visible = false;
        this.flameInner.visible = false;
        this.coalMat.emissiveIntensity = 0.0;
        this.fireLight.intensity = 0.0;
        for (let i = 0; i < 44; i += 1) {
          this.particles.spawn(
            FIRE_POS.x + (Math.random() - 0.5) * 0.7,
            FIRE_POS.y + 0.25 + Math.random() * 0.4,
            FIRE_POS.z + (Math.random() - 0.5) * 0.7,
            (Math.random() - 0.5) * 1.2,
            1.6 + Math.random() * 2.2,
            (Math.random() - 0.5) * 1.2,
            0.92, 0.95, 0.98,
            0.36 + Math.random() * 0.34,
            1.4 + Math.random() * 0.9,
            1.2
          );
        }
        this._syncUI();
        this._toast('水流已熄灭篝火，升起白烟蒸汽！');
      }
    }

    // Waterfall spray & rising mist (Scheme A & C)
    if (this.state.scheme === 'a' || this.state.scheme === 'c') {
      const flowScale = this.state.scheme === 'a'
        ? 1.0
        : clamp(0.18 + this.voxelFluid.totalSpill * 2.8, 0.0, 1.35) * (1.0 - this.freezeAmt);
      this.wfUpperMat.uniforms.uFlowAlpha.value = (this.state.scheme === 'a' ? 0.92 : clamp(0.55 + this.voxelFluid.totalSpill * 1.4, 0.25, 0.95));
      this.wfLowerMat.uniforms.uFlowAlpha.value = this.state.scheme === 'a' ? 0.95 : clamp(flowScale * 0.92, 0.08, 0.95);
      this.plungeFoamMat.uniforms.uAlpha.value = flowScale * 0.92;
      this.plungeFoamMesh.scale.setScalar(0.72 + flowScale * 0.42);

      // Inject ripples proportional to real spill flow into lagoon!
      if (flowScale > 0.08) {
        if (this.state.scheme === 'c') {
          let injected = false;
          for (let gx = 8; gx <= 17; gx += 1) {
            const sp = this.voxelFluid.smoothSpill[gx];
            if (sp > 0.008) {
              const wx = OX + gx + 0.5 + (Math.random() - 0.5) * 0.5;
              const str = clamp(sp * 1.9, 0.08, 0.38);
              this.ripple.disturb(wx, -0.45, str, 0.65, clamp(sp * 2.6, 0.15, 0.62));
              injected = true;
            }
          }
          if (!injected && !this.state.gateClosed && Math.random() < 0.5) {
            this.ripple.disturb((Math.random() - 0.5) * 1.4, -0.5, 0.12, 0.55, 0.22);
          }
        } else {
          this.ripple.disturb((Math.random() - 0.5) * 1.6, -0.5, 0.22, 0.65, 0.42);
        }

        if (Math.random() < 0.65 * flowScale) {
          this.particles.spawn(
            (Math.random() - 0.5) * 2.1,
            LAGOON_Y + 0.12,
            -0.55 + (Math.random() - 0.5) * 0.85,
            (Math.random() - 0.5) * 1.3,
            0.9 + Math.random() * 1.2 * flowScale,
            0.4 + Math.random() * 0.8,
            0.92, 0.97, 1.0,
            0.38 + Math.random() * 0.32,
            0.95 + Math.random() * 0.55,
            0.75
          );
        }
      }
    }

    // Geothermal boiling steam plumes & rising bubbles (Scheme C)
    if (this.state.scheme === 'c' && this.boilAmt > 0.05) {
      const spawns = Math.ceil(this.boilAmt * 3);
      for (let i = 0; i < spawns; i += 1) {
        const rx = -8.0 + Math.random() * 16.0;
        const rz = 0.0 + Math.random() * 9.0;
        if (this.terrain.getFloorYAtWorld(rx, rz) >= -0.3) continue;
        this.particles.spawn(
          rx,
          LAGOON_Y + 0.15,
          rz,
          (Math.random() - 0.5) * 0.45,
          1.2 + Math.random() * 1.6,
          (Math.random() - 0.5) * 0.45,
          0.95, 0.97, 0.99,
          0.32 + Math.random() * 0.36,
          1.35 + Math.random() * 0.85,
          0.95
        );
      }
    }

    // Subtle crystal pulse
    this.crystalLight.intensity = (this.isUnderwater ? 14.0 : 8.5) + Math.sin(this.simTime * 2.4) * 2.0;

    this.particles.update(dt);
  }

  _updateUnderwaterAtmosphere(force = false) {
    const p = TIME_PRESETS[this.state.time];
    const inLagoonXZ = this.camera.position.x > -10.8 && this.camera.position.x < 10.8
      && this.camera.position.z > -1.4 && this.camera.position.z < CUTAWAY_Z;
    const allowUW = this.state.scheme !== 'baseline';
    const nextUW = allowUW && inLagoonXZ && this.camera.position.y < LAGOON_Y - 0.04;

    if (nextUW !== this.isUnderwater || force) {
      this.isUnderwater = nextUW;
      if (this.isUnderwater) {
        this.scene.fog.color.copy(p.uwFogColor);
        this.scene.fog.density = p.uwFogBase * lerp(1.55, 0.68, this.state.clarity);
        this.hemiLight.color.setHex(0x52c8dc);
        this.hemiLight.groundColor.setHex(0x0c3447);
        this.hemiLight.intensity = this.state.time === 'night' ? 0.95 : 1.45;
      } else {
        this.scene.fog.color.copy(p.fogColor);
        this.scene.fog.density = p.fogDensity;
        this.hemiLight.color.copy(p.hemiSky);
        this.hemiLight.groundColor.copy(p.hemiGround);
        this.hemiLight.intensity = p.hemiIntensity;
      }
      this.godRayGroup.visible = this.isUnderwater;
      this.marineSnow.visible = this.isUnderwater;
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

    // 1. Refraction + Depth pass (hide optical lagoon, cutaway slab, particles, godrays)
    this.opticalLagoonMesh.visible = false;
    this.cutawaySlabMesh.visible = false;
    const prevRays = this.godRayGroup.visible;
    const prevSnow = this.marineSnow.visible;
    this.godRayGroup.visible = false;
    this.marineSnow.visible = false;
    this.sharedUniforms.uClipSign.value = 0.0;
    this.voxelWaterUniforms.uClipSign.value = 0.0;

    renderer.setRenderTarget(this.refractRT);
    renderer.clear();
    renderer.render(this.scene, this.camera);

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
      // Avoid near-vertical gimbal lock when looking straight down
      const horizLen = Math.hypot(fwd.x, fwd.z);
      if (horizLen < 0.02) {
        this.reflectCam.up.set(0, 0, -1);
      } else {
        this.reflectCam.up.set(0, 1, 0);
      }
      this.reflectCam.lookAt(mirTarget);
      this.reflectCam.updateMatrixWorld(true);
      this.reflectCam.updateProjectionMatrix();

      // Projective matrix maps world water point -> exact UV in reflectRT (zero flip ambiguity!)
      this.opticalUniforms.uReflectVP.value.multiplyMatrices(
        this.reflectCam.projectionMatrix,
        this.reflectCam.matrixWorldInverse
      );

      // Clip everything below lagoon surface so submerged ruins never bleed into reflection
      this.sharedUniforms.uClipY.value = LAGOON_Y - 0.05;
      this.sharedUniforms.uClipSign.value = 1.0;
      this.voxelWaterUniforms.uClipY.value = LAGOON_Y - 0.05;
      this.voxelWaterUniforms.uClipSign.value = 1.0;
      this.wfUpperMat.uniforms.uClipSign.value = 1.0;
      this.wfLowerMat.uniforms.uClipSign.value = 1.0;
      this.particles.material.uniforms.uClipSign.value = 1.0;

      renderer.setRenderTarget(this.reflectRT);
      renderer.clear();
      renderer.render(this.scene, this.reflectCam);

      this.sharedUniforms.uClipSign.value = 0.0;
      this.voxelWaterUniforms.uClipSign.value = 0.0;
      this.wfUpperMat.uniforms.uClipSign.value = 0.0;
      this.wfLowerMat.uniforms.uClipSign.value = 0.0;
      this.particles.material.uniforms.uClipSign.value = 0.0;
      this.scene.fog.color.copy(prevFogColor);
      this.scene.fog.density = prevFogDensity;
      this.opticalUniforms.uHasReflect.value = 1.0;
    } else {
      this.opticalUniforms.uHasReflect.value = 0.0;
    }

    // Restore visibility for main pass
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

    // Sync time & phase uniforms
    this.sharedUniforms.uTime.value = this.simTime;
    this.sharedUniforms.uFreezeAmt.value = this.freezeAmt;
    this.opticalUniforms.uTime.value = this.simTime;
    this.opticalUniforms.uFreezeAmt.value = this.freezeAmt;
    this.opticalUniforms.uBoilAmt.value = this.boilAmt;
    this.voxelWaterUniforms.uFreezeAmt.value = this.freezeAmt;
    this.voxelWaterUniforms.uBoilAmt.value = this.boilAmt;
    this.wfUpperMat.uniforms.uFreezeAmt.value = this.freezeAmt;
    this.wfLowerMat.uniforms.uFreezeAmt.value = this.freezeAmt;
    this.cutawaySlabUniforms.uFreezeAmt.value = this.freezeAmt;

    // Step active fluid simulations
    if (this.state.scheme === 'a' || this.state.scheme === 'c') {
      this.ripple.step(dt, this.freezeAmt);
    }
    if (this.state.scheme === 'b' || this.state.scheme === 'c') {
      const hybrid = this.state.scheme === 'c';
      this.voxelFluid.step(dt, hybrid, this.freezeAmt, true);
      this.voxelFluid.rebuildMesh(hybrid, this.state.cutaway);
    }

    // Update entities & atmosphere
    this._updateSwimmer(dt);
    this._updateBodies(dt);
    this._updateFish(dt);
    this._updateFireAndParticles(dt);
    this._updateUnderwaterAtmosphere(false);
    this._updateBaselineUniforms();

    // Animate marine snow gentle drift
    if (this.marineSnow.visible) {
      this.marineSnow.position.y = Math.sin(this.simTime * 0.5) * 0.25;
      this.marineSnow.rotation.y = this.simTime * 0.03;
    }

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
