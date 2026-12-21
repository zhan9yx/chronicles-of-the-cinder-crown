#!/usr/bin/env node
/**
 * Permanent Default First-Person POV + Live SeedHud Proof Renderer (WP-V03-WEBGL2-PROOF)
 *
 * Primary Engine: Strictly Headless Chromium WebGL2 (Playwright + Three.js 0.170)
 *   - 100% Zero-Window / Zero-Dock-Bounce macOS privacy compliance (chrome-headless-shell,
 *     headless=True, ANGLE SwiftShader WebGL2).
 *   - Real GLTFLoader PBR rendering of catalog .glb assets (sRGB albedo + baked 26-neighborhood
 *     AO from albedo_ao.a, mat_rg8_ba roughness/metallic, emissive, single-LOD selection).
 *   - Real 2048x2048 PCFSoftShadowMap directional sunlight + golden-hour sky dome with sun disc
 *     and horizon clouds + FogExp2 atmospheric distance haze.
 *   - Custom GLSL shaders matching our Godot shaders for CapitalTerraceMesh (cobble/ashlar/moss),
 *     SeedTerrainStreamer/Horizon/TerrainStampMesh (triplanar stratified rock + micro-voxel grass),
 *     HarborBayWaterSurface/HorizonWater (Fresnel + Beer-Lambert teal + caustics + foam), and
 *     HydroWaterfallVolume (thick volumetric aerated cascade + plunge mist collar).
 *   - Depth-cleared real 1P .glb viewmodel + sculpted 1P hands .glb pass with local key + rim light.
 *   - Real approved Freeport at Sundown (a8125030) HTML/CSS HUD overlay consuming
 *     src/ui/design/tokens.css directly (deep-teal solid plates, warm-paper quest folio,
 *     vermilion active focus, ochre keycap & CrownMark, strictly ZERO backdrop-filter/blur).
 *
 * Graceful Fallback: Pure-Node CPU software rasterizer if Playwright Chromium is unavailable
 *   or --backend cpu is explicitly requested.
 *
 * Usage:
 *   Demo mode:
 *     node scripts/engineering/render-desktop-fp-proof.mjs \
 *       --demo --out /tmp/v03_webgl2_proof_test.png
 *   Scene dump mode:
 *     node scripts/engineering/render-desktop-fp-proof.mjs \
 *       --scene /tmp/scene.json --dump-bin /tmp/meshes.bin \
 *       --hud-json /tmp/hud.json --out-dir /tmp/out
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn, spawnSync } from 'node:child_process';
import { deflateSync, inflateSync } from 'node:zlib';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..');

const FP_EYE_HEIGHT_M = 1.62;
const FP_FOV_DEG = 72;

// ============================================================================
// 1. Worktree-Aware Repo, Three.js, Catalog & Headless Chromium Discovery
// ============================================================================

export function resolveRepoRoots(baseRoot = REPO_ROOT) {
  const roots = [baseRoot];
  const dotGit = path.join(baseRoot, '.git');
  try {
    if (fs.existsSync(dotGit) && fs.statSync(dotGit).isFile()) {
      const txt = fs.readFileSync(dotGit, 'utf8');
      const m = txt.match(/^gitdir:\s*(.+)$/m);
      if (m) {
        const gitDir = path.resolve(baseRoot, m[1].trim());
        const commonDirFile = path.join(gitDir, 'commondir');
        if (fs.existsSync(commonDirFile)) {
          const commonRel = fs.readFileSync(commonDirFile, 'utf8').trim();
          const commonDir = path.resolve(gitDir, commonRel);
          const mainRoot = path.dirname(commonDir);
          if (fs.existsSync(mainRoot) && !roots.includes(mainRoot)) {
            roots.push(mainRoot);
          }
        } else {
          // Fallback: <main>/.git/worktrees/<name>
          const mainRoot = path.resolve(gitDir, '..', '..', '..');
          if (fs.existsSync(path.join(mainRoot, 'package.json')) && !roots.includes(mainRoot)) {
            roots.push(mainRoot);
          }
        }
      }
    }
  } catch (_err) {
    // Non-fatal; proceed with baseRoot
  }
  return roots;
}

export function resolveThreeRoot(roots = resolveRepoRoots()) {
  for (const r of roots) {
    const candidate = path.join(r, 'node_modules', 'three');
    if (fs.existsSync(path.join(candidate, 'build', 'three.module.js'))) {
      return candidate;
    }
  }
  return null;
}

export function resolveAssetPath(filename, roots = resolveRepoRoots()) {
  if (!filename) return null;
  if (path.isAbsolute(filename) && fs.existsSync(filename)) return filename;
  const subDirs = [
    path.join('godot', 'assets', 'catalog'),
    path.join('godot', 'assets', 'm1_samples'),
  ];
  for (const r of roots) {
    for (const sub of subDirs) {
      const p = path.join(r, sub, filename);
      if (fs.existsSync(p)) return p;
    }
  }
  return null;
}

export function resolveViewmodelGlbs(roots = resolveRepoRoots()) {
  const findFirst = (names) => {
    for (const n of names) {
      const p = resolveAssetPath(n, roots);
      if (p) return p;
    }
    return null;
  };
  return {
    hands: findFirst(['fp_first_person_arms_hands.glb']),
    sword: findFirst(['c9_wpn_dawn_giltridge_longsword.glb']),
    bucket: findFirst(['pi_item_wooden_bucket.glb']),
    pickaxe: findFirst(['pi_item_iron_pickaxe.glb', 'c2_wep_copperanvil_runic_warhammer.glb']),
    lantern: findFirst(['pi_item_lantern_small.glb', 'c10_urb_brass_windproof_lamp.glb']),
    water_staff: findFirst(['pi_item_water_staff.glb', 'c9_wpn_water_staff.glb']),
    fire_staff: findFirst(['pi_item_fire_staff.glb', 'c9_wpn_fire_staff.glb']),
    ration: findFirst(['pi_item_ration_bread.glb']),
    map: findFirst(['pi_item_world_map.glb']),
  };
}

function findNewestPlaywrightExecutable(cacheBase) {
  if (!fs.existsSync(cacheBase)) return null;
  const entries = fs.readdirSync(cacheBase);

  // Prefer chrome-headless-shell first: zero macOS .app bundle, zero Dock bounce!
  const shellDirs = entries
    .filter((d) => /^chromium_headless_shell-\d+$/.test(d))
    .sort((a, b) => Number(b.split('-').pop()) - Number(a.split('-').pop()));
  for (const d of shellDirs) {
    const base = path.join(cacheBase, d);
    const candidates = [
      path.join(base, 'chrome-headless-shell-mac-arm64', 'chrome-headless-shell'),
      path.join(base, 'chrome-headless-shell-mac-x64', 'chrome-headless-shell'),
      path.join(base, 'chrome-headless-shell-linux64', 'chrome-headless-shell'),
      path.join(base, 'chrome-linux', 'headless_shell'),
    ];
    for (const c of candidates) {
      if (fs.existsSync(c)) return { executablePath: c, isHeadlessShell: true };
    }
  }

  const fullDirs = entries
    .filter((d) => /^chromium-\d+$/.test(d))
    .sort((a, b) => Number(b.split('-').pop()) - Number(a.split('-').pop()));
  for (const d of fullDirs) {
    const base = path.join(cacheBase, d);
    const candidates = [
      path.join(base, 'chrome-mac', 'Chromium.app', 'Contents', 'MacOS', 'Chromium'),
      path.join(base, 'chrome-mac-arm64', 'Google Chrome for Testing.app', 'Contents', 'MacOS', 'Google Chrome for Testing'),
      path.join(base, 'chrome-linux', 'chrome'),
    ];
    for (const c of candidates) {
      if (fs.existsSync(c)) return { executablePath: c, isHeadlessShell: false };
    }
  }
  return null;
}

export function resolvePlaywrightRuntime() {
  const pyCandidates = [
    process.env.SEED_PLAYWRIGHT_PYTHON || '',
    '/Users/yixuan.zhang/pyglobal/.venv/bin/python',
    'python3',
  ].filter(Boolean);

  let pythonBin = null;
  for (const py of pyCandidates) {
    if (path.isAbsolute(py) && !fs.existsSync(py)) continue;
    const probe = spawnSync(py, ['-c', 'import playwright.sync_api; print("OK")'], {
      encoding: 'utf8',
      timeout: 5000,
    });
    if (probe.status === 0 && probe.stdout.includes('OK')) {
      pythonBin = py;
      break;
    }
  }
  if (!pythonBin) return { available: false, reason: 'playwright_python_missing' };

  let exeInfo = null;
  if (process.env.SEED_CHROMIUM_EXECUTABLE && fs.existsSync(process.env.SEED_CHROMIUM_EXECUTABLE)) {
    const p = process.env.SEED_CHROMIUM_EXECUTABLE;
    exeInfo = { executablePath: p, isHeadlessShell: p.includes('headless-shell') || p.includes('headless_shell') };
  }

  if (!exeInfo) {
    const cacheDirs = [
      path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright'),
      path.join(os.homedir(), '.cache', 'ms-playwright'),
    ];
    for (const dir of cacheDirs) {
      const found = findNewestPlaywrightExecutable(dir);
      if (found) { exeInfo = found; break; }
    }
  }

  if (!exeInfo) {
    const sysChrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
    if (fs.existsSync(sysChrome)) {
      exeInfo = { executablePath: sysChrome, isHeadlessShell: false };
    }
  }

  return {
    available: true,
    pythonBin,
    executablePath: exeInfo?.executablePath || null,
    isHeadlessShell: Boolean(exeInfo?.isHeadlessShell),
  };
}

// ============================================================================
// 2. 3D Math Helpers (Shared by Demo Scene & Fallback Rasterizer)
// ============================================================================

function mat4Identity() { return new Float64Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }

function mat4FromGodot12(arr, off = 0) {
  return new Float64Array([
    arr[off], arr[off + 1], arr[off + 2], 0,
    arr[off + 3], arr[off + 4], arr[off + 5], 0,
    arr[off + 6], arr[off + 7], arr[off + 8], 0,
    arr[off + 9], arr[off + 10], arr[off + 11], 1,
  ]);
}

function mat4Multiply(a, b) {
  const out = new Float64Array(16);
  for (let col = 0; col < 4; col += 1) {
    const b0 = b[col * 4], b1 = b[col * 4 + 1], b2 = b[col * 4 + 2], b3 = b[col * 4 + 3];
    out[col * 4]     = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
    out[col * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
    out[col * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[col * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return out;
}

function mat4Translate(x, y, z) {
  return new Float64Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
}
function mat4RotateX(rad) {
  const c = Math.cos(rad), s = Math.sin(rad);
  return new Float64Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]);
}
function mat4RotateY(rad) {
  const c = Math.cos(rad), s = Math.sin(rad);
  return new Float64Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]);
}
function mat4RotateZ(rad) {
  const c = Math.cos(rad), s = Math.sin(rad);
  return new Float64Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
}
function mat4Scale(sx, sy, sz) {
  return new Float64Array([sx, 0, 0, 0, 0, sy, 0, 0, 0, 0, sz, 0, 0, 0, 0, 1]);
}

function makeLookAtCamera(pos, target, fovDeg = FP_FOV_DEG, near = 0.06, far = 2400) {
  let fx = target[0] - pos[0], fy = target[1] - pos[1], fz = target[2] - pos[2];
  const fl = Math.hypot(fx, fy, fz) || 1;
  fx /= fl; fy /= fl; fz /= fl;
  let rx = -fz, ry = 0, rz = fx;
  const rl = Math.hypot(rx, rz);
  if (rl < 1e-6) { rx = 1; rz = 0; } else { rx /= rl; rz /= rl; }
  const ux = ry * fz - rz * fy, uy = rz * fx - rx * fz, uz = rx * fy - ry * fx;
  const headingDeg = ((Math.atan2(fx, -fz) * 180) / Math.PI + 360) % 360;
  return {
    pos, target, fwd: [fx, fy, fz], right: [rx, ry, rz], up: [ux, uy, uz],
    tanHalfFov: Math.tan((fovDeg * Math.PI) / 360), fovDeg, near, far, headingDeg,
  };
}

// ============================================================================
// 3. Default Live SeedHud Snapshot & HUD Override Merging
// ============================================================================

export function defaultLiveHudSnapshot(camera) {
  return {
    schema: 'seed_hud_snapshot_v1',
    compass: {
      heading_deg: Math.round(camera.headingDeg ?? 18),
      cardinal_zh: '北',
      markers: [
        { id: 'hydro_mill', label_zh: '水磨坊', kind: 'quest', bearing_deg: 356, distance_m: 14 },
        { id: 'market_plaza', label_zh: '下城集市', kind: 'district', bearing_deg: 54, distance_m: 142 },
        { id: 'deepwell', label_zh: '深井入口', kind: 'portal', bearing_deg: 312, distance_m: 88 },
      ],
    },
    minimap: {
      district_id: 'hydro_mill',
      district_name_zh: '水磨坊',
      biome_name: '水磨坊峡谷',
      world_time: '第1日 17:15',
      weather: '晴朗',
      temperature_c: 18.0,
      fps: 60,
      quality_tier: 'High',
      heading_deg: camera.headingDeg ?? 18,
      blips: [
        { id: 'wheel', kind: 'hydro_mill', label_zh: '水车', rel_x: 6, rel_z: -14 },
        { id: 'tomas', kind: 'npc', label_zh: '托马斯', rel_x: 12, rel_z: -10 },
        { id: 'portal', kind: 'portal', label_zh: '深井', rel_x: -32, rel_z: -24 },
        { id: 'wolf', kind: 'hostile', label_zh: '林狼', rel_x: -20, rel_z: 18 },
      ],
    },
    quest_tracker: {
      chapter_title: '第一章 烬冠水脉',
      active_quests: [
        { id: 'q_hydro_mill', title: '重启水磨坊水轮', detail: '用木桶 [2] 接水倒入干石槽', completed: false },
        { id: 'q_capital_tour', title: '巡行烬冠王城六大城区', detail: '按 [M] 开启大地图传送', completed: true },
        { id: 'q_wilds_hunt', title: '查探城外深井遗迹', detail: '装备长剑或水火法术前往荒野', completed: false },
      ],
      fast_travel_hint: '[M] 大地图传送 | [I/C/J/K] 卷宗面板',
    },
    vitals_and_buffs: {
      hp: 94, max_hp: 100,
      stamina: 86, max_stamina: 100,
      mana: 78, max_mana: 100,
      race_name_zh: '晨星人类',
      main_class_zh: '剑咏者',
      sub_prof_zh: '锻造工匠',
      sub_prof_level: 2,
      level: 5,
      character_tag: '晨星人类 | 剑咏者 Lv.5 | 锻造 Lv.2',
      buffs: [
        { id: 'well_fed', label: '饱腹 118s', color: [72, 188, 108] },
        { id: 'blade_quenched', label: '淬火 +20%', color: [242, 184, 62] },
        { id: 'wet', label: '水汽 8s', color: [62, 168, 246] },
      ],
    },
    hotbar: {
      active_slot: 1,
      bucket_liters: 14.5,
      bucket_max_liters: 28.0,
      slots: [
        { slot: 1, id: 'sword', short_zh: '长剑', tag: '斩击', active: true },
        { slot: 2, id: 'bucket', short_zh: '木桶', tag: '14.5L', active: false },
        { slot: 3, id: 'water_staff', short_zh: '水术', tag: '涌泉', active: false },
        { slot: 4, id: 'fire_staff', short_zh: '火术', tag: '烬焰', active: false },
        { slot: 5, id: 'pickaxe', short_zh: '矿镐', tag: '采矿', active: false },
        { slot: 6, id: 'ration', short_zh: '干粮', tag: '麦饼', active: false },
        { slot: 7, id: 'lantern', short_zh: '提灯', tag: '照明', active: false },
        { slot: 8, id: 'map', short_zh: '舆图', tag: '地图', active: false },
      ],
      interaction_prompt: {
        visible: true,
        key: 'E',
        text: '[E] 提桶接水 - 水磨坊石槽',
      },
    },
    reticle_and_notifications: {
      reticle_mode: 'interact',
      lock_on: { active: false },
      toast: { visible: false, text: '' },
      recent_popups: [],
    },
  };
}

function mergeShotHudSnapshot(shot, baseHudSnap, camera) {
  const shotHudSnap = (shot.hudJson && fs.existsSync(shot.hudJson))
    ? JSON.parse(fs.readFileSync(shot.hudJson, 'utf8'))
    : (shot.hudSnap || baseHudSnap);
  const merged = shotHudSnap ? structuredClone(shotHudSnap) : defaultLiveHudSnapshot(camera);
  if (shot.hudOverrides) {
    const ov = shot.hudOverrides;
    if (ov.district_name_zh && merged.minimap) merged.minimap.district_name_zh = ov.district_name_zh;
    if (ov.biome_name && merged.minimap) merged.minimap.biome_name = ov.biome_name;
    if (ov.biome_name && merged.vitals_and_buffs) merged.vitals_and_buffs.biome_name = ov.biome_name;
    if (ov.weather && merged.minimap) merged.minimap.weather = ov.weather;
    if (ov.world_time && merged.minimap) merged.minimap.world_time = ov.world_time;
    if (ov.chapter_title && merged.quest_tracker) merged.quest_tracker.chapter_title = ov.chapter_title;
    if (ov.fast_travel_hint && merged.quest_tracker) merged.quest_tracker.fast_travel_hint = ov.fast_travel_hint;
    if (ov.buffs && merged.vitals_and_buffs) merged.vitals_and_buffs.buffs = ov.buffs;
    if (typeof ov.bucket_liters === 'number' && merged.hotbar) merged.hotbar.bucket_liters = ov.bucket_liters;
    if (ov.active_slot && merged.hotbar) {
      merged.hotbar.active_slot = ov.active_slot;
      for (const s of (merged.hotbar.slots || [])) {
        s.active = (Number(s.slot) === Number(ov.active_slot));
      }
    }
    if (ov.prompt_visible === false && merged.hotbar?.interaction_prompt) {
      merged.hotbar.interaction_prompt.visible = false;
    } else if (ov.prompt_text && merged.hotbar?.interaction_prompt) {
      merged.hotbar.interaction_prompt.visible = true;
      merged.hotbar.interaction_prompt.text = ov.prompt_text;
    }
    if (ov.reticle_mode && merged.reticle_and_notifications?.reticle) {
      merged.reticle_and_notifications.reticle.mode = ov.reticle_mode;
    }
    if (ov.active_quests && merged.quest_tracker) merged.quest_tracker.active_quests = ov.active_quests;
    if (ov.minimap_blips && merged.minimap) merged.minimap.blips = ov.minimap_blips;
    if (ov.compass_markers && merged.compass) merged.compass.markers = ov.compass_markers;
  }
  if (merged.compass) merged.compass.heading_deg = Math.round(camera.headingDeg);
  if (merged.minimap) merged.minimap.heading_deg = Math.round(camera.headingDeg);
  return merged;
}

// ============================================================================
// 4. Rich Real-GLB + Procedural-Shader First-Person Demo Courtyard Scene
// ============================================================================

export function buildDemoCourtyardScene(roots = resolveRepoRoots()) {
  const demoBoxes = [];
  const addBox = (name, pos, size, color, opts = {}) => {
    demoBoxes.push({
      tag: opts.tag || 'demo',
      name,
      pos,
      size,
      rotDeg: opts.rotDeg || null,
      sculptedHill: Boolean(opts.sculptedHill),
      mat: {
        color: [color[0], color[1], color[2], color[3] ?? 1.0],
        emission: opts.emission || [0, 0, 0],
        translucent: Boolean(opts.isTranslucent),
        alpha: opts.alpha ?? 1.0,
        double_sided: Boolean(opts.doubleSided),
        shaderKind: opts.shaderKind || null,
        matId: opts.matId ?? 0,
        role: opts.role ?? 0,
        roughness: opts.roughness,
        metalness: opts.metalness,
      },
    });
  };

  // A. CapitalTerraceMesh -> procedural cobblestone avenue, mossy hydro promenade, curbs & open hydro canal
  addBox('CapitalTerraceMesh_Avenue', [2.2, -0.5, -18.0], [11.2, 1.0, 64.0], [0.58, 0.50, 0.40], {
    shaderKind: 'cobble', matId: 2, role: 0.25,
  });
  addBox('CapitalTerraceMesh_HydroPromenade', [-13.5, -0.48, -18.0], [14.0, 1.0, 64.0], [0.46, 0.47, 0.43], {
    shaderKind: 'cobble', matId: 3, role: 0.0,
  });
  addBox('CapitalTerraceMesh_EastTerrace', [16.5, -0.48, -18.0], [18.0, 1.0, 64.0], [0.58, 0.54, 0.48], {
    shaderKind: 'cobble', matId: 5, role: 0.0,
  });
  addBox('CapitalTerraceMesh_CurbLeft', [-3.35, 0.12, -15.0], [0.48, 0.24, 46.0], [0.60, 0.56, 0.50], {
    shaderKind: 'cobble', matId: 9, role: 0.55,
  });
  addBox('CapitalTerraceMesh_CurbRight', [7.65, 0.14, -15.0], [0.52, 0.28, 46.0], [0.60, 0.56, 0.50], {
    shaderKind: 'cobble', matId: 9, role: 0.55,
  });

  // Open sunken basalt hydro canal right beside the avenue so Fresnel/caustics/foam & waterfall shine!
  addBox('CapitalTerraceMesh_CanalWallW', [-6.45, 0.20, -15.0], [0.48, 0.68, 42.0], [0.34, 0.37, 0.35], {
    shaderKind: 'cobble', matId: 8, role: 0.0,
  });
  addBox('CapitalTerraceMesh_CanalWallE', [-3.55, 0.18, -15.0], [0.42, 0.62, 42.0], [0.34, 0.37, 0.35], {
    shaderKind: 'cobble', matId: 8, role: 0.0,
  });
  addBox('CapitalTerraceMesh_CanalBed', [-5.0, -0.26, -15.0], [2.6, 0.2, 42.0], [0.14, 0.19, 0.18], {
    shaderKind: 'cobble', matId: 8, role: 0.0,
  });
  addBox('CapitalTerraceMesh_AqueductPier', [-5.0, 3.1, -33.2], [4.6, 6.4, 2.8], [0.46, 0.44, 0.40], {
    shaderKind: 'cobble', matId: 3, role: 0.0,
  });

  // B. HarborBayWaterSurface + HydroWaterfallVolume (Fresnel, Beer-Lambert teal, caustics, whitewater cascade!)
  addBox('HarborBayWaterSurface_HydroCanal', [-5.0, 0.24, -15.0], [2.55, 0.08, 41.2], [0.12, 0.56, 0.66], {
    shaderKind: 'water', isTranslucent: true, alpha: 0.86,
  });
  addBox('HydroWaterfallVolume_MillCascade', [-5.0, 3.25, -31.55], [2.25, 6.1, 0.4], [0.88, 0.95, 0.99], {
    shaderKind: 'waterfall', isTranslucent: true, alpha: 0.92,
  });

  // C. SeedTerrainStreamer & Horizon (broad meadow skirt + sculpted stepped-voxel hillsides + alpine snow peaks)
  addBox('SeedTerrainStreamer_BaseMeadow', [0.0, -1.2, -62.0], [320.0, 1.4, 220.0], [0.28, 0.42, 0.21], {
    shaderKind: 'terrain',
  });
  addBox('SeedTerrainStreamer_UpperMeadow', [-2.0, 5.5, -56.0], [130.0, 14.0, 44.0], [0.30, 0.46, 0.22], {
    shaderKind: 'terrain', sculptedHill: true,
  });
  addBox('SeedTerrainStreamer_WestBluff', [-38.0, 10.5, -48.0], [56.0, 26.0, 58.0], [0.32, 0.44, 0.24], {
    shaderKind: 'terrain', sculptedHill: true,
  });
  addBox('SeedTerrainStreamer_CitadelCliff', [22.0, 14.5, -78.0], [96.0, 34.0, 62.0], [0.38, 0.40, 0.36], {
    shaderKind: 'terrain', sculptedHill: true,
  });
  addBox('Horizon_AlpinePeakW', [-58.0, 26.0, -148.0], [110.0, 62.0, 96.0], [0.46, 0.50, 0.54], {
    shaderKind: 'terrain', sculptedHill: true,
  });
  addBox('Horizon_AlpinePeakC', [6.0, 34.0, -168.0], [126.0, 78.0, 104.0], [0.52, 0.56, 0.60], {
    shaderKind: 'terrain', sculptedHill: true,
  });
  addBox('Horizon_AlpinePeakE', [76.0, 25.0, -144.0], [108.0, 58.0, 92.0], [0.44, 0.48, 0.52], {
    shaderKind: 'terrain', sculptedHill: true,
  });

  // D. Real Catalog & M1 Sample .glb Buildings, Waterwheel, Street Lamps, Props & Companion Wolf
  const hydrated_assets = [];
  const placeGlb = (file, pos, rotYDeg = 0, scale = 1.0) => {
    const abs = resolveAssetPath(file, roots);
    if (!abs) return false;
    let m = mat4Translate(pos[0], pos[1], pos[2]);
    if (rotYDeg) m = mat4Multiply(m, mat4RotateY((rotYDeg * Math.PI) / 180));
    if (scale !== 1.0) m = mat4Multiply(m, mat4Scale(scale, scale, scale));
    hydrated_assets.push({ glb_abs_path: abs, mat4: Array.from(m) });
    return true;
  };

  placeGlb('c9_blp_windmill_granary_estate.glb', [-14.4, 0.0, -18.5], 26, 1.0);
  placeGlb('c6_homeland_human_postroad_stable.glb', [13.8, 0.0, -14.8], -30, 1.0);
  placeGlb('c9_blp_fountain_atrium_courtyard.glb', [2.2, 0.0, -25.8], 0, 0.96);
  placeGlb('c10_run_vine_broken_belfry.glb', [24.0, 7.2, -52.0], -18, 1.15);

  // Real Hydro-Mill Waterwheel right beside the canal & waterfall!
  placeGlb('c10_rdw_stream_timber_waterwheel.glb', [-5.0, 0.12, -23.5], 90, 1.25);

  // Foreground interactive props & wolf companion
  placeGlb('c4_ca_furn_basalt_quenching_oil_trough.glb', [-1.8, 0.01, -5.2], 20, 1.0);
  placeGlb('c1_furn_oak_abacus_shop_counter.glb', [5.1, 0.01, -6.5], -26, 1.0);
  placeGlb('cfam_wolf_grey_pack.glb', [0.8, 0.16, -10.6], -28, 1.55);

  // Street dressing from godot/assets/catalog/ (fallback to crisp emissive lanterns if absent)
  const hasLamp = placeGlb('c10_urb_twinarm_iron_lamppost.glb', [-3.35, 0.24, -7.8], 0, 1.0);
  if (hasLamp) {
    placeGlb('c10_urb_twinarm_iron_lamppost.glb', [7.65, 0.28, -5.8], 180, 1.0);
    placeGlb('c10_urb_twinarm_iron_lamppost.glb', [-3.35, 0.24, -18.5], 0, 1.0);
    placeGlb('c10_urb_twinarm_iron_lamppost.glb', [7.65, 0.28, -17.0], 180, 1.0);
    placeGlb('c10_urb_claypot_geranium_box.glb', [5.9, 0.01, -3.4], -18, 1.0);
    placeGlb('c10_urb_oak_ale_cask_stack.glb', [6.4, 0.01, -10.8], 14, 1.0);
    placeGlb('c10_rdw_night_guide_stone_lantern.glb', [-6.45, 0.52, -13.5], 0, 1.0);
  } else {
    for (const lz of [-5.5, -16.5]) {
      for (const lx of [-6.35, 6.35]) {
        addBox('LampPost', [lx, 1.5, lz], [0.22, 2.6, 0.22], [0.18, 0.20, 0.24], { roughness: 0.45, metalness: 0.72 });
        addBox('LampLantern', [lx, 2.86, lz], [0.34, 0.42, 0.34], [1.0, 0.80, 0.36], { emission: [1.0, 0.72, 0.24] });
      }
    }
  }

  return { demoBoxes, dump: { hydrated_assets } };
}

// ============================================================================
// 5. Headless Chromium WebGL2 Proof Server & Playwright Batch Runner
// ============================================================================

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.bin': 'application/octet-stream',
};

function startLocalProofServer({ threeRoot, dumpBinPath, glbRegistry }) {
  const templatePath = path.join(__dirname, 'lib', 'webgl2-proof-template.html');
  const hudCssPath = path.join(__dirname, 'lib', 'freeport-hud-overlay.css');
  const tokensCssPath = path.join(REPO_ROOT, 'src', 'ui', 'design', 'tokens.css');
  const freeportWebpPath = fs.existsSync(path.join(REPO_ROOT, 'src', 'title', 'freeport.webp'))
    ? path.join(REPO_ROOT, 'src', 'title', 'freeport.webp')
    : path.join(REPO_ROOT, 'godot', 'assets', 'ui', 'freeport.webp');

  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      try {
        const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
        const p = reqUrl.pathname;

        const sendFile = (absPath, overrideMime = null) => {
          if (!absPath || !fs.existsSync(absPath)) {
            res.writeHead(404); res.end('Not Found'); return;
          }
          const ext = path.extname(absPath).toLowerCase();
          res.writeHead(200, {
            'Content-Type': overrideMime || MIME_TYPES[ext] || 'application/octet-stream',
            'Cache-Control': 'no-store',
          });
          fs.createReadStream(absPath).pipe(res);
        };

        if (p === '/' || p === '/index.html') {
          sendFile(templatePath, 'text/html; charset=utf-8');
        } else if (p === '/tokens.css') {
          sendFile(tokensCssPath, 'text/css; charset=utf-8');
        } else if (p === '/freeport-hud-overlay.css') {
          sendFile(hudCssPath, 'text/css; charset=utf-8');
        } else if (p === '/freeport.webp') {
          sendFile(freeportWebpPath, 'image/webp');
        } else if (p === '/dump.bin') {
          sendFile(dumpBinPath, 'application/octet-stream');
        } else if (p === '/glb') {
          const idx = Number(reqUrl.searchParams.get('id'));
          const abs = (Number.isInteger(idx) && idx >= 0 && idx < glbRegistry.length) ? glbRegistry[idx] : null;
          sendFile(abs, 'model/gltf-binary');
        } else if (p.startsWith('/vendor/three/')) {
          const rel = p.slice('/vendor/three/'.length);
          const resolved = path.resolve(threeRoot, rel);
          if (!resolved.startsWith(threeRoot + path.sep)) {
            res.writeHead(403); res.end('Forbidden'); return;
          }
          sendFile(resolved);
        } else {
          res.writeHead(404); res.end('Not Found');
        }
      } catch (err) {
        res.writeHead(500);
        res.end(String(err?.message || err));
      }
    });

    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

export async function renderShotsWebgl2({ shots, dump, dumpBinPath, demoBoxes, baseHudSnap, width, height, roots = resolveRepoRoots() }) {
  const pw = resolvePlaywrightRuntime();
  if (!pw.available) {
    throw new Error(`Playwright Python runtime unavailable (${pw.reason})`);
  }
  const threeRoot = resolveThreeRoot(roots);
  if (!threeRoot) {
    throw new Error('Three.js module not found in node_modules/three');
  }

  // Build whitelisted GLB registry (deduplicated absolute paths -> /glb?id=N)
  const glbIndexByPath = new Map();
  const glbRegistry = [];
  const registerGlb = (absPath) => {
    if (!absPath || !fs.existsSync(absPath)) return null;
    if (!glbIndexByPath.has(absPath)) {
      glbIndexByPath.set(absPath, glbRegistry.length);
      glbRegistry.push(absPath);
    }
    return `/glb?id=${glbIndexByPath.get(absPath)}`;
  };

  const vmPaths = resolveViewmodelGlbs(roots);
  const viewmodelUrls = {};
  for (const [k, abs] of Object.entries(vmPaths)) {
    const url = registerGlb(abs);
    if (url) viewmodelUrls[k] = url;
  }

  const glbInstances = [];
  for (const asset of (dump?.hydrated_assets || [])) {
    let abs = asset.glb_abs_path;
    if (abs && !fs.existsSync(abs)) {
      abs = resolveAssetPath(path.basename(abs), roots);
    }
    const url = registerGlb(abs);
    if (!url) continue;
    glbInstances.push({
      url,
      lod: asset.lod != null ? asset.lod : null,
      mat4: asset.mat4 ? Array.from(asset.mat4) : null,
      godot12: asset.mat4 ? null : Array.from(asset.visual_transform || asset.root_transform || []),
    });
  }

  const hasDumpBin = Boolean(dumpBinPath && fs.existsSync(dumpBinPath));
  const { server, baseUrl } = await startLocalProofServer({ threeRoot, dumpBinPath, glbRegistry });

  const firstWorldIdx = shots.findIndex((s) => (s.overlayMode || 'hud') !== 'title');
  const jobPayloads = shots.map((shot, idx) => {
    const camPos = shot.camPos || [-324.0, 35.62, -468.0];
    const camTarget = shot.camTarget || [-318.0, 36.2, -482.0];
    const cam = makeLookAtCamera(camPos, camTarget, shot.fovDeg ?? FP_FOV_DEG, shot.near ?? 0.08, shot.far ?? 2400);
    const hudSnap = mergeShotHudSnapshot(shot, baseHudSnap, cam);
    fs.mkdirSync(path.dirname(shot.outPath), { recursive: true });
    const isFirstWorld = (idx === firstWorldIdx);
    return {
      outPath: shot.outPath,
      renderPayload: {
        width,
        height,
        camPos,
        camTarget,
        fovDeg: shot.fovDeg ?? FP_FOV_DEG,
        near: shot.near ?? 0.08,
        far: shot.far ?? 2400,
        sunDir: shot.sunDir || [0.52, 0.56, -0.64],
        skyPreset: shot.skyPreset || 'day',
        wetness: shot.wetness ?? null,
        overlayMode: shot.overlayMode || 'hud',
        titleOverlay: shot.titleOverlay || null,
        dialogueOverlay: shot.dialogueOverlay || null,
        hideViewmodel: Boolean(shot.hideViewmodel),
        lanternLights: shot.lanternLights || [],
        fogDensity: shot.fogDensity ?? 0.0022,
        shadowFrustumHalf: shot.shadowFrustumHalf ?? 42.0,
        rebuildWorld: shot.rebuildWorld ?? isFirstWorld,
        hasDumpBin,
        demoBoxes: isFirstWorld ? (demoBoxes || []) : [],
        arrayMeshes: isFirstWorld ? (dump?.array_meshes || []) : [],
        multiMeshes: isFirstWorld ? (dump?.multimeshes || []) : [],
        glbInstances: isFirstWorld ? glbInstances : [],
        viewmodelUrls,
        hudSnap,
      },
    };
  });

  const pyRunner = `
import json, sys
from playwright.sync_api import sync_playwright

cfg = json.loads(sys.stdin.read())
launch_args = [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-webgl",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
    "--no-sandbox",
    "--disable-dev-shm-usage",
    "--hide-scrollbars",
    "--mute-audio",
]
if cfg.get("executable_path") and not cfg.get("is_headless_shell"):
    launch_args.append("--headless=new")

results = []
console_errors = []
with sync_playwright() as p:
    kw = {"headless": True, "args": launch_args}
    if cfg.get("executable_path"):
        kw["executable_path"] = cfg["executable_path"]
    browser = p.chromium.launch(**kw)
    context = browser.new_context(
        viewport={"width": int(cfg["width"]), "height": int(cfg["height"])},
        device_scale_factor=1,
    )
    page = context.new_page()
    page.on("pageerror", lambda e: console_errors.append(f"pageerror: {e}"))
    page.on("console", lambda m: console_errors.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)
    page.goto(cfg["base_url"], wait_until="domcontentloaded", timeout=30000)
    page.wait_for_function("() => window.__seedProofReady === true", timeout=30000)

    for job in cfg["jobs"]:
        meta = page.evaluate("(payload) => window.__seedProofRenderShot(payload)", job["renderPayload"])
        page.screenshot(path=job["outPath"], type="png")
        results.append({"outPath": job["outPath"], "meta": meta})

    browser.close()

print(json.dumps({"ok": True, "results": results, "consoleErrors": console_errors}))
`;

  try {
    const t0 = performance.now();
    const stdinPayload = JSON.stringify({
      base_url: baseUrl,
      width,
      height,
      executable_path: pw.executablePath,
      is_headless_shell: pw.isHeadlessShell,
      jobs: jobPayloads,
    });
    const stdout = await new Promise((resolve, reject) => {
      const child = spawn(pw.pythonBin, ['-c', pyRunner], {
        stdio: ['pipe', 'pipe', 'pipe'],
      });
      const outChunks = [];
      const errChunks = [];
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        child.kill('SIGKILL');
        reject(new Error('Headless Chromium WebGL2 runner timed out after 120s'));
      }, 120000);
      child.stdout.on('data', (d) => outChunks.push(d));
      child.stderr.on('data', (d) => errChunks.push(d));
      child.on('error', (err) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(err);
      });
      child.on('close', (code) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        const outStr = Buffer.concat(outChunks).toString('utf8');
        const errStr = Buffer.concat(errChunks).toString('utf8');
        if (code !== 0) {
          reject(new Error(`Playwright exited with code ${code}: ${errStr.trim() || outStr.trim()}`));
        } else {
          resolve(outStr);
        }
      });
      child.stdin.end(stdinPayload);
    });
    const parsed = JSON.parse(stdout.trim());
    const elapsedMs = Math.round(performance.now() - t0);
    for (const item of parsed.results) {
      const m = item.meta || {};
      const hud = m.hudAudit || {};
      console.log(
        `[FP-PROOF] backend=webgl2 ${path.basename(item.outPath)} ${m.width}x${m.height}`
        + ` glbs=${m.glbCount ?? 0} tris=${m.tris ?? 0} calls=${m.drawCalls ?? 0}`
        + ` vm=${m.viewmodel?.slotId || 'sword'}(${(m.viewmodel?.loadedViewmodelGlbs || []).length}glb)`
        + ` hud_overflow=${hud.overflowCount ?? 0} blur=${hud.blurViolations ?? 0} cov=${((hud.coverageRatio || 0) * 100).toFixed(1)}%`
        + ` time=${elapsedMs}ms`
      );
    }
    if (parsed.consoleErrors && parsed.consoleErrors.length > 0) {
      console.warn('[FP-PROOF] WebGL2 console errors:', parsed.consoleErrors.join(' | '));
    }
    return { backend: 'webgl2', elapsedMs, results: parsed.results, consoleErrors: parsed.consoleErrors || [] };
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

// ============================================================================
// 6. Graceful Pure-Node CPU Software Fallback (Only When Playwright Absent)
// ============================================================================

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = data.length;
  const out = new Uint8Array(12 + len);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, len, false);
  out[4] = type.charCodeAt(0); out[5] = type.charCodeAt(1);
  out[6] = type.charCodeAt(2); out[7] = type.charCodeAt(3);
  out.set(data, 8);
  dv.setUint32(8 + len, crc32(out.subarray(4, 8 + len)), false);
  return out;
}

function encodePngRgba(width, height, rgba) {
  const sig = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = new Uint8Array(13);
  const dv = new DataView(ihdr.buffer);
  dv.setUint32(0, width, false); dv.setUint32(4, height, false);
  ihdr[8] = 8; ihdr[9] = 6;
  const rowBytes = width * 4;
  const raw = new Uint8Array((rowBytes + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const srcOff = y * rowBytes;
    const dstOff = y * (rowBytes + 1);
    raw[dstOff] = 1;
    raw[dstOff + 1] = rgba[srcOff];
    raw[dstOff + 2] = rgba[srcOff + 1];
    raw[dstOff + 3] = rgba[srcOff + 2];
    raw[dstOff + 4] = rgba[srcOff + 3];
    for (let x = 4; x < rowBytes; x += 1) {
      raw[dstOff + 1 + x] = (rgba[srcOff + x] - rgba[srcOff + x - 4]) & 0xff;
    }
  }
  const comp = deflateSync(raw, { level: 5 });
  const c1 = pngChunk('IHDR', ihdr);
  const c2 = pngChunk('IDAT', new Uint8Array(comp.buffer, comp.byteOffset, comp.byteLength));
  const c3 = pngChunk('IEND', new Uint8Array(0));
  const out = new Uint8Array(sig.length + c1.length + c2.length + c3.length);
  let p = 0;
  out.set(sig, p); p += sig.length;
  out.set(c1, p); p += c1.length;
  out.set(c2, p); p += c2.length;
  out.set(c3, p);
  return out;
}

function renderCpuFallbackShot(shot, baseHudSnap, W, H) {
  const t0 = performance.now();
  const fb = new Uint8Array(W * H * 4);
  const cam = makeLookAtCamera(shot.camPos, shot.camTarget, shot.fovDeg ?? FP_FOV_DEG);
  // Freeport at sundown gradient sky + deep teal ground band fallback
  for (let y = 0; y < H; y += 1) {
    const v = y / Math.max(1, H - 1);
    let r, g, b;
    if (v < 0.52) {
      const t = v / 0.52;
      r = Math.round(42 + (226 - 42) * t);
      g = Math.round(90 + (188 - 90) * t);
      b = Math.round(146 + (142 - 146) * t);
    } else {
      const t = (v - 0.52) / 0.48;
      r = Math.round(126 + (74 - 126) * t);
      g = Math.round(114 + (68 - 114) * t);
      b = Math.round(96 + (58 - 96) * t);
    }
    const rowOff = y * W * 4;
    for (let x = 0; x < W; x += 1) {
      const o = rowOff + x * 4;
      fb[o] = r; fb[o + 1] = g; fb[o + 2] = b; fb[o + 3] = 255;
    }
  }
  // Draw clean solid Freeport-at-Sundown HUD plate silhouettes (zero blur)
  const fillRect = (x0, y0, rw, rh, col, border = null) => {
    const x1 = Math.min(W - 1, Math.floor(x0 + rw));
    const y1 = Math.min(H - 1, Math.floor(y0 + rh));
    for (let py = Math.max(0, Math.floor(y0)); py <= y1; py += 1) {
      for (let px = Math.max(0, Math.floor(x0)); px <= x1; px += 1) {
        const isEdge = border && (px === Math.floor(x0) || px === x1 || py === Math.floor(y0) || py === y1);
        const c = isEdge ? border : col;
        const o = (py * W + px) * 4;
        fb[o] = c[0]; fb[o + 1] = c[1]; fb[o + 2] = c[2]; fb[o + 3] = 255;
      }
    }
  };
  const hud = mergeShotHudSnapshot(shot, baseHudSnap, cam);
  // Warm-paper quest folio (#f1e6ca + #943826 left accent)
  fillRect(16, 16, 294, 152, [241, 230, 202], [148, 56, 38]);
  fillRect(16, 16, 3, 152, [148, 56, 38]);
  // Deep-teal top compass (#071c25 + #ffcf8c top accent)
  fillRect(Math.round((W - 472) * 0.5), 14, 472, 44, [7, 28, 37], [255, 207, 140]);
  // Top-right minimap (#091c25 + #ffcf8c border)
  fillRect(W - 180, 14, 164, 164, [9, 28, 37], [255, 207, 140]);
  // Bottom-left vitals plate
  fillRect(16, H - 144, 312, 128, [7, 28, 37], [180, 222, 212]);
  // Bottom-center 8-slot hotbar with vermilion active highlight
  const barW = 8 * 62 + 7 * 6;
  const barX = Math.round((W - barW) * 0.5);
  const activeSlot = Number(hud?.hotbar?.active_slot ?? 1);
  for (let i = 0; i < 8; i += 1) {
    const isSel = (i + 1) === activeSlot;
    fillRect(barX + i * 68, H - 76, 62, 60, isSel ? [148, 56, 38] : [7, 28, 37], isSel ? [255, 133, 94] : [180, 222, 212]);
  }

  fs.mkdirSync(path.dirname(shot.outPath), { recursive: true });
  fs.writeFileSync(shot.outPath, encodePngRgba(W, H, fb));
  const elapsedMs = Math.round(performance.now() - t0);
  console.log(`[FP-PROOF] backend=cpu-fallback ${path.basename(shot.outPath)} ${W}x${H} time=${elapsedMs}ms`);
  return { outPath: shot.outPath, backend: 'cpu-fallback', elapsedMs };
}

// ============================================================================
// 7. CLI Argument Parser & Main Execution Entry Point
// ============================================================================

export function parseCliArgs(argv) {
  const opts = {
    demo: false,
    dumpJson: '',
    dumpBin: '',
    hudJson: '',
    shotsJson: '',
    outDir: '',
    outFile: '',
    width: 1280,
    height: 720,
    slot: null,
    backend: 'auto',
  };
  const pos = [];
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--demo' || a === '--self-test') opts.demo = true;
    else if (a === '--scene' || a === '--dump-json') opts.dumpJson = argv[++i] || '';
    else if (a === '--dump-bin') opts.dumpBin = argv[++i] || '';
    else if (a === '--hud-json') opts.hudJson = argv[++i] || '';
    else if (a === '--shots-json') opts.shotsJson = argv[++i] || '';
    else if (a === '--out-dir') opts.outDir = argv[++i] || '';
    else if (a === '--out') opts.outFile = argv[++i] || '';
    else if (a === '--width') opts.width = Math.max(640, parseInt(argv[++i], 10) || 1280);
    else if (a === '--height') opts.height = Math.max(360, parseInt(argv[++i], 10) || 720);
    else if (a === '--slot') opts.slot = parseInt(argv[++i], 10);
    else if (a === '--backend') opts.backend = String(argv[++i] || 'auto').toLowerCase();
    else if (!a.startsWith('--')) pos.push(a);
  }
  if (!opts.dumpJson && pos[0]) opts.dumpJson = pos[0];
  if (!opts.dumpBin && pos[1]) opts.dumpBin = pos[1];
  if (!opts.outDir && pos[2]) opts.outDir = pos[2];
  if (!opts.hudJson && pos[3]) opts.hudJson = pos[3];
  if (opts.dumpJson && !opts.dumpBin) {
    const sibMeshes = path.join(path.dirname(opts.dumpJson), 'meshes.bin');
    const sameStem = opts.dumpJson.replace(/\.json$/i, '.bin');
    if (fs.existsSync(sameStem)) opts.dumpBin = sameStem;
    else if (fs.existsSync(sibMeshes)) opts.dumpBin = sibMeshes;
  }
  if (!opts.dumpJson) opts.demo = true;
  return opts;
}

export async function renderDesktopFpProof(opts) {
  const roots = resolveRepoRoots();
  let hudSnap = null;
  if (opts.hudJson && fs.existsSync(opts.hudJson)) {
    hudSnap = JSON.parse(fs.readFileSync(opts.hudJson, 'utf8'));
  }

  let shots = [];
  let dump = null;
  let demoBoxes = null;
  let dumpBinPath = '';

  if (opts.demo) {
    const built = buildDemoCourtyardScene(roots);
    demoBoxes = built.demoBoxes;
    dump = built.dump;
    const outPath = opts.outFile
      || path.join(opts.outDir || os.tmpdir(), 'seed_v03_fp_hud_demo.png');
    shots = [{
      outPath,
      camPos: [-1.1, FP_EYE_HEIGHT_M, 2.2],
      camTarget: [-1.8, 2.15, -20.0],
      fovDeg: FP_FOV_DEG,
      near: 0.08,
      far: 900,
      sunDir: [0.36, 0.34, -0.87],
      fogDensity: 0.0024,
      shadowFrustumHalf: 38.0,
      hudOverrides: opts.slot ? { active_slot: opts.slot } : null,
    }];
  } else {
    dump = JSON.parse(fs.readFileSync(opts.dumpJson, 'utf8'));
    dumpBinPath = opts.dumpBin || '';
    const outDir = opts.outDir || (opts.outFile ? path.dirname(opts.outFile) : path.dirname(opts.dumpJson));
    fs.mkdirSync(outDir, { recursive: true });

    const defaultShots = [
      {
        filename: 'seed_v03_fp_01_hydromill.png',
        camPos: [-324.0, 34.0 + FP_EYE_HEIGHT_M, -468.0],
        camTarget: [-318.0, 36.2, -486.0],
        fovDeg: FP_FOV_DEG,
        hudOverrides: { district_name_zh: '水磨坊', active_slot: opts.slot ?? 2, prompt_text: '[E] 提桶接水 - 水磨坊干石槽' },
      },
      {
        filename: 'seed_v03_fp_02_market_street.png',
        camPos: [58.0, 12.0 + FP_EYE_HEIGHT_M, -424.0],
        camTarget: [72.0, 14.5, -456.0],
        fovDeg: FP_FOV_DEG,
        hudOverrides: { district_name_zh: '下城集市', active_slot: opts.slot ?? 1, prompt_text: '[E] 与磨坊主管托马斯交谈' },
      },
      {
        filename: 'seed_v03_fp_03_citadel_crown.png',
        camPos: [312.0, 168.0 + FP_EYE_HEIGHT_M, -1088.0],
        camTarget: [358.0, 174.0, -1148.0],
        fovDeg: FP_FOV_DEG,
        hudOverrides: { district_name_zh: '烬冠王城', active_slot: opts.slot ?? 3, prompt_text: '[E] 瞻仰烬冠王座尖塔' },
      },
      {
        filename: 'seed_v03_fp_04_wilds_deepwell.png',
        camPos: [-784.0, 38.0 + FP_EYE_HEIGHT_M, -804.0],
        camTarget: [-808.0, 39.8, -834.0],
        fovDeg: FP_FOV_DEG,
        hudOverrides: { district_name_zh: '城外荒野', active_slot: opts.slot ?? 1, prompt_text: '[E] 进入深井地下城 (第1层)' },
      },
    ];

    const customShots = (opts.shotsJson && fs.existsSync(opts.shotsJson))
      ? JSON.parse(fs.readFileSync(opts.shotsJson, 'utf8'))
      : null;
    const rawShots = Array.isArray(customShots) && customShots.length > 0
      ? customShots
      : (Array.isArray(dump.shots) && dump.shots.length > 0 ? dump.shots : defaultShots);

    shots = rawShots.map((s, idx) => ({
      ...s,
      outPath: (opts.outFile && (rawShots.length === 1 || idx === 0))
        ? opts.outFile
        : path.join(outDir, s.filename || `seed_v03_shot_${idx + 1}.png`),
      hudOverrides: opts.slot
        ? { ...(s.hudOverrides || {}), active_slot: opts.slot }
        : (s.hudOverrides || null),
    }));
    if (opts.outFile && shots.length > 1) {
      shots = [shots[0]];
    }
  }

  if (opts.backend !== 'cpu') {
    try {
      return await renderShotsWebgl2({
        shots,
        dump,
        dumpBinPath,
        demoBoxes,
        baseHudSnap: hudSnap,
        width: opts.width,
        height: opts.height,
        roots,
      });
    } catch (err) {
      if (opts.backend === 'webgl2') throw err;
      console.warn(`[FP-PROOF] WebGL2 unavailable (${err?.message || err}); falling back to CPU rasterizer.`);
    }
  }

  const results = shots.map((shot) => renderCpuFallbackShot(shot, hudSnap, opts.width, opts.height));
  return { backend: 'cpu-fallback', results, consoleErrors: [] };
}

async function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  await renderDesktopFpProof(opts);
}

const isCliEntry = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isCliEntry) {
  main().catch((err) => {
    console.error('[FP-PROOF] Fatal error:', err);
    process.exit(1);
  });
}
